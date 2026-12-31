import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { startTestApp, type TestApp } from './helpers/testApp';

let app: TestApp;

before(async () => {
  app = await startTestApp('security', { RATE_LIMIT_ENABLED: 'true' });
});
after(() => app?.close());

describe('Rate limits', () => {
  it('does not count successful logins, and blocks the 11th wrong one with a JSON reply', async () => {
    const user = await app.createUser('limited');
    const login = (password: string) =>
      app.request('POST', '/auth/login', { email: user.email, password });
    for (let i = 0; i < 12; i += 1) assert.equal((await login('Password123!')).status, 200);
    for (let i = 0; i < 10; i += 1) assert.equal((await login('wrong')).status, 401);
    const blocked = await login('wrong');
    assert.equal(blocked.status, 429);
    assert.equal(blocked.body.success, false);
    assert.equal(blocked.body.error.code, 'RATE_LIMITED');
  });
});

describe('Production settings', () => {
  const start = (settings: Record<string, string>) => {
    const result = spawnSync(process.execPath, ['-e', 'require(process.argv[1])', path.join(__dirname, '../config/env.js')], {
      env: { PATH: process.env.PATH, NODE_ENV: 'production', JWT_SECRET: 'x'.repeat(40), DOTENV_CONFIG_PATH: '/dev/null', ...settings },
      encoding: 'utf8',
    });
    return { started: result.status === 0, output: result.stderr };
  };

  it('refuses unsafe settings and starts with safe defaults', () => {
    const seeding = start({ AUTO_SEED_DEMO: 'true' });
    assert.equal(seeding.started, false);
    assert.match(seeding.output, /AUTO_SEED_DEMO must be false/);
    assert.equal(start({ EMAIL_MODE: 'console' }).started, false);
    assert.match(start({ EMAIL_MODE: 'resend' }).output, /RESEND_API_KEY, EMAIL_FROM, WEB_APP_URL/);
    assert.match(start({ EMAIL_MODE: 'smtp' }).output, /SMTP_USER, SMTP_PASSWORD, WEB_APP_URL/);
    assert.match(start({ CLOUDINARY_CLOUD_NAME: 'x' }).output, /CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET/);
    assert.equal(start({ TRUST_PROXY: 'true' }).started, false);
    assert.equal(start({}).started, true);
  });

  it('blocks the demo accounts in production only', () => {
    const check = (nodeEnv: string) =>
      spawnSync(
        process.execPath,
        [
          '-e',
          "const d = require(process.argv[1]); console.log(d.isBlockedDemoAccount('Admin@demo.franchisedunia.local'), d.isBlockedDemoAccount('me@example.com'))",
          path.join(__dirname, '../utils/demoAccounts.js'),
        ],
        { env: { PATH: process.env.PATH, NODE_ENV: nodeEnv, JWT_SECRET: 'x', AUTO_SEED_DEMO: 'false' }, encoding: 'utf8' }
      ).stdout.trim();
    assert.equal(check('production'), 'true false');
    assert.equal(check('development'), 'false false');
  });
});
