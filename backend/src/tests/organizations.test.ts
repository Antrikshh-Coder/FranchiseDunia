import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { after, before, describe, it } from 'node:test';
import { OrganizationModel } from '../models';
import { LISTING, startTestApp, type TestApp, type TestUser } from './helpers/testApp';

const SECRET = 'only-for-automated-tests';
const sha1 = (text: string) => crypto.createHash('sha1').update(text + SECRET).digest('hex');

let app: TestApp;
let owner: TestUser;
let other: TestUser;
let admin: TestUser;
let orgId: string;
let listing: { _id: string; slug: string };

async function publishListing(fields: Record<string, unknown> = {}) {
  const created = await app.request('POST', '/opportunities', { ...LISTING, ...fields }, owner);
  const { opportunity } = created.body.data;
  await app.request('POST', `/admin/opportunities/${opportunity._id}/decision`, { decision: 'approve' }, admin);
  return opportunity;
}

before(async () => {
  app = await startTestApp('organizations', {
    CLOUDINARY_CLOUD_NAME: 'test-cloud',
    CLOUDINARY_API_KEY: '12345',
    CLOUDINARY_API_SECRET: SECRET,
  });
  owner = await app.createUser('logo-owner');
  other = await app.createUser('logo-other');
  admin = await app.createUser('logo-admin', { roles: ['registered_user', 'admin'] });
  listing = await publishListing();
  orgId = (await OrganizationModel.findOne({ ownerUserId: owner.id }))!.id;
});
after(() => app?.close());

describe('Organisation logo', () => {
  const signedReply = (id: string, version: number) => ({
    version,
    signature: sha1(`public_id=franchisedunia/logos/${id}&version=${version}`),
  });

  it('signs an upload for the owner only, and never returns the secret', async () => {
    const path = `/organizations/${orgId}/logo-upload`;
    assert.equal((await app.request('POST', path)).status, 401);
    assert.equal((await app.request('POST', path, undefined, other)).status, 403);

    const reply = await app.request('POST', path, undefined, owner);
    assert.equal(reply.status, 200, JSON.stringify(reply.body));
    const { uploadUrl, fields } = reply.body.data;
    assert.equal(uploadUrl, 'https://api.cloudinary.com/v1_1/test-cloud/image/upload');
    assert.equal(
      fields.signature,
      sha1(
        `allowed_formats=png,jpg,webp&overwrite=true&public_id=franchisedunia/logos/${orgId}&timestamp=${fields.timestamp}&transformation=c_limit,h_512,w_512`
      )
    );
    assert.ok(!JSON.stringify(reply.body).includes(SECRET));
  });

  it('saves only an upload that Cloudinary confirmed, then shows and removes it', async () => {
    const path = `/organizations/${orgId}/logo`;
    const save = (body: unknown, user: TestUser = owner) => app.request('PUT', path, body, user);
    const listed = async (slug = listing.slug) =>
      (await app.request('GET', `/opportunities/${slug}`)).body.data.opportunity.organizationId;

    assert.equal((await save({ version: 5, signature: 'made-up' })).body.error.code, 'INVALID_LOGO_UPLOAD');
    assert.equal((await save(signedReply(other.id, 5))).status, 400, 'signed for another record');
    assert.equal((await save(signedReply(orgId, 5), other)).status, 403);
    assert.equal((await listed()).logoUrl, null);

    assert.equal((await save(signedReply(orgId, 5))).status, 200);
    const expected = `https://res.cloudinary.com/test-cloud/image/upload/c_limit,f_auto,h_256,q_auto,w_256/v5/franchisedunia/logos/${orgId}`;
    assert.equal((await listed()).logoUrl, expected);
    const list = await app.request('GET', '/opportunities');
    assert.equal(list.body.data.items[0].organizationId.logoUrl, expected);
    const me = await app.request('GET', '/auth/me', undefined, owner);
    assert.equal(me.body.data.organizations[0].logoUrl, expected);

    const secret = await publishListing({ title: 'Quiet machine shop sale', confidentialMode: true });
    assert.equal(await listed(secret.slug), null, 'a confidential listing shows no logo');

    assert.equal((await app.request('DELETE', path, undefined, other)).status, 403);
    assert.equal((await app.request('DELETE', path, undefined, owner)).status, 200);
    assert.equal((await listed()).logoUrl, null);
  });
});
