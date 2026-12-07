import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../app';

let server: http.Server;
let baseUrl: string;

before(async () => {
  const app = createApp();
  server = app.listen(0);
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Failed to bind test server port');
  }
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
});

describe('FranchiseDunia API Foundation', () => {
  it('GET /api/v1/health returns standardized success envelope with honest DB status', async () => {
    const res = await fetch(`${baseUrl}/api/v1/health`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as {
      success: boolean;
      data: { api: string; server: { status: string }; database: { status: string } };
      meta: Record<string, unknown>;
    };
    assert.equal(body.success, true);
    assert.equal(body.data.api, 'ok');
    assert.equal(body.data.server.status, 'running');
    assert.ok(['connected', 'disconnected', 'unconfigured', 'unavailable'].includes(body.data.database.status));
    assert.deepEqual(body.meta, {});
  });

  it('GET /api/v1/health?strict=true returns 503 when DB is not connected', async () => {
    const res = await fetch(`${baseUrl}/api/v1/health?strict=true`);
    assert.equal(res.status, 503);
    const body = (await res.json()) as {
      success: boolean;
      error: { code: string; message: string; requestId: string };
    };
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'DATABASE_UNAVAILABLE');
    assert.ok(body.error.requestId.length > 0);
  });

  it('GET /api/v1/health?strict=invalid returns 400 VALIDATION_ERROR', async () => {
    const res = await fetch(`${baseUrl}/api/v1/health?strict=invalid`);
    assert.equal(res.status, 400);
    const body = (await res.json()) as {
      success: boolean;
      error: { code: string; details: Array<{ field?: string }> };
    };
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'VALIDATION_ERROR');
    assert.ok(body.error.details.length > 0);
  });

  it('GET /api/v1/nonexistent returns 404 ROUTE_NOT_FOUND envelope', async () => {
    const res = await fetch(`${baseUrl}/api/v1/nonexistent`);
    assert.equal(res.status, 404);
    const body = (await res.json()) as {
      success: boolean;
      error: { code: string; requestId: string };
    };
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'ROUTE_NOT_FOUND');
    assert.ok(body.error.requestId.length > 0);
  });
});
