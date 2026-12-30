import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import mongoose from 'mongoose';
import { eventInput, LISTING, startTestApp, type SentEmail, type TestApp, type TestUser } from './helpers/testApp';

let app: TestApp;

before(async () => {
  app = await startTestApp('accounts');
});
after(() => app?.close());

async function register(name: string): Promise<TestUser> {
  const email = `${name}@example.com`;
  const res = await app.request('POST', '/auth/register', {
    email,
    password: 'OldPassword1',
    fullName: `New ${name}`,
    businessRoles: ['franchise_brand'],
    acceptedTerms: true,
  });
  assert.equal(res.status, 201);
  assert.equal(res.body.data.user.emailVerified, false);
  return { id: res.body.data.user.id, email, token: res.body.data.accessToken };
}
const tokenIn = (mail: SentEmail, page: string) => {
  const url = new URL(mail.action!.url);
  assert.equal(url.pathname, page);
  return url.searchParams.get('token')!;
};
const login = (email: string, password: string) =>
  app.request('POST', '/auth/login', { email, password });
const isVerified = async (user: TestUser) =>
  (await app.request('GET', '/auth/me', undefined, user)).body.data.user.emailVerified;
const updateUser = async (user: TestUser, fields: Record<string, unknown>) => {
  const { UserModel } = await import('../models');
  await UserModel.updateOne({ _id: user.id }, { $set: fields });
};

describe('Email verification', () => {
  it('verifies once, and a used, wrong or missing token gets 400', async () => {
    const user = await register('verify');
    const token = tokenIn(await app.waitForEmail(user.email, /Verify/), '/verify-email');
    assert.equal(await isVerified(user), false);
    const verify = (body: unknown) => app.request('POST', '/auth/verify-email', body);
    assert.deepEqual((await verify({ token })).body.data, { verified: true });
    assert.equal(await isVerified(user), true);
    for (const body of [{ token }, { token: 'wrong' }, { token: '' }, {}, { token: 5 }]) {
      const res = await verify(body);
      assert.equal(res.status, 400);
      assert.equal(res.body.error.code, 'INVALID_OR_EXPIRED_TOKEN');
    }
    const resend = await app.request('POST', '/auth/resend-verification', undefined, user);
    assert.equal(resend.body.error.code, 'ALREADY_VERIFIED');
  });

  it('refuses an expired link, and a new link replaces the old one', async () => {
    const user = await register('resend');
    const first = tokenIn(await app.waitForEmail(user.email, /Verify/), '/verify-email');
    const resend = () => app.request('POST', '/auth/resend-verification', undefined, user);
    assert.equal((await resend()).status, 429, 'one email a minute');
    await updateUser(user, { emailVerificationSentAt: new Date(Date.now() - 61_000) });
    assert.deepEqual((await resend()).body.data, { sent: true });
    const second = tokenIn(await app.waitForEmail(user.email, /Verify/), '/verify-email');
    const verify = (token: string) => app.request('POST', '/auth/verify-email', { token });
    assert.equal((await verify(first)).status, 400);
    await updateUser(user, { emailVerificationExpiresAt: new Date(Date.now() - 1000) });
    assert.equal((await verify(second)).status, 400);
    assert.equal(await isVerified(user), false);
  });

  it('lets an unverified user browse and save, but not publish or contact people', async () => {
    const user = await register('unverified');
    const attempts: Array<[string, unknown]> = [
      ['/opportunities', LISTING],
      ['/events', eventInput()],
      ['/connections', { recipientId: user.id, introMessage: 'Hello, I am interested.' }],
      [`/events/${user.id}/register`, {}],
    ];
    for (const [path, body] of attempts) {
      const res = await app.request('POST', path, body, user);
      assert.equal(res.status, 403, path);
      assert.equal(res.body.error.code, 'EMAIL_NOT_VERIFIED');
    }
    assert.equal((await app.request('GET', '/saved', undefined, user)).status, 200);
  });
});

describe('Password reset', () => {
  it('replaces the password, signs out old sessions and works once', async () => {
    const user = await register('reset');
    assert.equal((await app.request('POST', '/auth/forgot-password', { email: 'RESET@example.com' })).status, 200);
    const token = tokenIn(await app.waitForEmail(user.email, /Reset/), '/reset-password');
    const reset = (password: string) => app.request('POST', '/auth/reset-password', { token, password });
    assert.equal((await reset('short')).body.error.code, 'VALIDATION_ERROR');
    assert.deepEqual((await reset('NewPassword1')).body.data, { reset: true });
    assert.equal((await reset('Another12345')).body.error.code, 'INVALID_OR_EXPIRED_TOKEN');

    assert.equal((await app.request('GET', '/auth/me', undefined, user)).status, 401);
    assert.equal((await login(user.email, 'OldPassword1')).status, 401);
    const fresh = await login(user.email, 'NewPassword1');
    assert.equal(fresh.status, 200);
    const session = { ...user, token: fresh.body.data.accessToken };
    assert.equal((await app.request('GET', '/auth/me', undefined, session)).status, 200);
  });

  it('answers the same for an unknown email, and sends nothing', async () => {
    const user = await register('known');
    const known = await app.request('POST', '/auth/forgot-password', { email: user.email });
    const unknown = await app.request('POST', '/auth/forgot-password', { email: 'nobody@example.com' });
    assert.equal(unknown.status, known.status);
    assert.deepEqual(unknown.body, known.body);
    await app.waitForEmail(user.email, /Reset/);
    assert.ok(!app.emails.some((mail) => mail.to === 'nobody@example.com'));
  });

  it('never stores a token that could be used directly', async () => {
    const user = await register('hashed');
    const token = tokenIn(await app.waitForEmail(user.email, /Verify/), '/verify-email');
    const { UserModel } = await import('../models');
    const saved = await UserModel.findById(user.id).select('+emailVerificationTokenHash').lean();
    assert.equal(token.length, 64);
    assert.ok(!JSON.stringify(saved).includes(token));
  });
});

describe('Logout', () => {
  const withCookie = (method: string, path: string, token: string) =>
    app.request(method, path, undefined, null, { Cookie: `fd_token=${token}` });

  it('ends that login for good, and leaves other devices signed in', async () => {
    const user = await register('logout');
    const signIn = async () => (await login(user.email, 'OldPassword1')).body.data.accessToken as string;
    const first = await signIn();
    const second = await signIn();
    assert.notEqual(first, second);
    assert.equal((await withCookie('GET', '/auth/me', first)).status, 200);

    assert.equal((await withCookie('POST', '/auth/logout', first)).status, 200);
    assert.equal((await withCookie('GET', '/auth/me', first)).status, 401, 'a copied cookie');
    const asBearer = await app.request('GET', '/auth/me', undefined, { ...user, token: first });
    assert.equal(asBearer.status, 401, 'a copied token');
    assert.equal((await withCookie('GET', '/auth/me', second)).status, 200, 'the other device');
    assert.equal((await withCookie('POST', '/auth/logout', first)).status, 200, 'a second logout');
    assert.equal((await withCookie('GET', '/auth/me', await signIn())).status, 200, 'a new login');

    const ended = mongoose.connection.collection('endedsessions');
    const saved = await ended.find().toArray();
    assert.equal(saved.length, 1);
    assert.ok(!JSON.stringify(saved).includes(first), 'only a hash is stored');
    assert.ok(saved[0].expiresAt.getTime() > Date.now());
    const indexes = await ended.indexes();
    assert.ok(indexes.some((index) => index.key.expiresAt === 1 && index.expireAfterSeconds === 0));
  });

  it('answers normally without a login or with a wrong one', async () => {
    assert.equal((await app.request('POST', '/auth/logout')).status, 200);
    assert.equal((await withCookie('POST', '/auth/logout', 'wrong')).status, 200);
  });
});

describe('Account status and errors', () => {
  it('blocks deleted and suspended accounts everywhere', async () => {
    const user = await register('closed');
    for (const [accountStatus, status] of [['deleted', 401], ['suspended', 403]] as const) {
      await updateUser(user, { accountStatus });
      assert.equal((await login(user.email, 'OldPassword1')).status, status);
      assert.equal((await app.request('GET', '/auth/me', undefined, user)).status, status);
    }
  });

  it('answers 400 for broken JSON and tells proxies not to store replies', async () => {
    const res = await app.request('POST', '/auth/login', '{"email":');
    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'INVALID_JSON');
    assert.equal(res.headers.get('cache-control'), 'no-store');
  });

  it('escapes names in the HTML email', async () => {
    const { renderHtml, renderText } = await import('../services/email.service');
    const mail = { to: 'a@example.com', subject: 's', paragraphs: ['<script>alert(1)</script>'] };
    assert.ok(!renderHtml(mail).includes('<script>'));
    assert.ok(renderText(mail).includes('<script>alert(1)</script>'));
  });
});
