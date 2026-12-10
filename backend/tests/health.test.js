import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('Phase 1 Core API Foundation', () => {
  const app = createApp();

  it('GET /api/v1/health returns service status and database state', async () => {
    const res = await request(app).get('/api/v1/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.service, 'journal-management-api');
    assert.ok(typeof res.body.data.uptimeSeconds === 'number');
    assert.ok(res.body.data.database);
  });

  it('GET /api/v1/unknown-route returns standardized 404 JSON error', async () => {
    const res = await request(app).get('/api/v1/unknown-route');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /Route not found/i);
  });
});
