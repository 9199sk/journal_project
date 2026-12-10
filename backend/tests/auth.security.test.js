import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import { User } from '../src/models/User.js';
import { clearTestMailOutbox, getTestMailOutbox } from '../src/services/mail.service.js';

const parseCookies = (res) => {
  const raw = res.headers['set-cookie'] || [];
  const header = raw.map((c) => c.split(';')[0]).join('; ');
  const csrfMatch = header.match(/jms_csrf_token=([^;]+)/);
  const refreshMatch = header.match(/jms_refresh_token=([^;]+)/);
  return {
    cookieHeader: header,
    csrfToken: csrfMatch ? csrfMatch[1] : '',
    refreshToken: refreshMatch ? refreshMatch[1] : '',
    rawCookies: raw,
  };
};

describe('Authentication, Token Security, CSRF & RBAC Authorization', { timeout: 120000 }, () => {
  let replSet;
  const app = createApp();

  let adminToken;
  let authorOneToken;
  let authorTwoToken;
  let editorToken;
  let eicToken;
  let reviewerToken;
  let unassignedReviewerToken;

  let authorOneManuscriptId;

  before(async () => {
    replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
    await mongoose.connect(replSet.getUri());
    clearTestMailOutbox();

    const adminHash = await bcrypt.hash('SuperAdmin123!', 10);
    await User.create({
      name: 'Admin User',
      email: 'sec-admin@example.org',
      passwordHash: adminHash,
      role: 'super_admin',
      isActive: true,
      emailVerified: true,
    });

    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'sec-admin@example.org', password: 'SuperAdmin123!' });
    adminToken = adminLogin.body.data.accessToken;
  });

  after(async () => {
    await mongoose.disconnect();
    if (replSet) {
      await replSet.stop();
    }
  });

  it('registers author safely (ignores client role escalation, hashes password, verifies email, rejects duplicate email)', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Dr. Alice Author',
      email: 'alice@university.edu',
      password: 'Password123!',
      role: 'super_admin', // Attempted privilege escalation
      affiliation: 'University A',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.data.user.role, 'author');
    assert.equal(res.body.data.user.passwordHash, undefined);
    assert.equal(res.body.data.user.emailVerified, false);
    assert.ok(res.body.data.accessToken);

    const cookies = parseCookies(res);
    assert.ok(cookies.refreshToken);
    assert.ok(cookies.rawCookies.some((c) => c.includes('jms_refresh_token=') && c.includes('HttpOnly')));

    // Email verification via token sent to mail outbox (never exposed in HTTP body)
    const mail = getTestMailOutbox().find((m) => m.to === 'alice@university.edu');
    assert.ok(mail);
    const tokenMatch = mail.text.match(/token:\s*([a-f0-9]+)/i);
    assert.ok(tokenMatch);

    const verifyRes = await request(app)
      .post('/api/auth/verify-email')
      .send({ token: tokenMatch[1] });
    assert.equal(verifyRes.status, 200);
    assert.equal(verifyRes.body.data.emailVerified, true);

    // Duplicate email rejected with 409
    const dupRes = await request(app).post('/api/auth/register').send({
      name: 'Alice Clone',
      email: 'alice@university.edu',
      password: 'Password123!',
    });
    assert.equal(dupRes.status, 409);

    authorOneToken = res.body.data.accessToken;
  });

  it('enforces JWT authentication, rejects expired tokens, and checks /api/auth/me', async () => {
    const noToken = await request(app).get('/api/auth/me');
    assert.equal(noToken.status, 401);

    const expiredToken = jwt.sign(
      { sub: new mongoose.Types.ObjectId().toString(), role: 'author', tokenVersion: 0, type: 'access' },
      env.jwt.accessSecret,
      { expiresIn: '-10s' }
    );
    const expiredRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${expiredToken}`);
    assert.equal(expiredRes.status, 401);
    assert.match(expiredRes.body.message, /expired/i);

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${authorOneToken}`);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.data.email, 'alice@university.edu');
    assert.equal(meRes.body.data.passwordHash, undefined);
  });

  it('enforces CSRF protection on cookie refresh, rotates refresh tokens, detects token reuse, and revokes on logout', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alice@university.edu', password: 'Password123!' });
    assert.equal(loginRes.status, 200);
    const session1 = parseCookies(loginRes);

    // Refresh without CSRF header must fail with 403
    const missingCsrf = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', session1.cookieHeader);
    assert.equal(missingCsrf.status, 403);

    // Valid refresh rotates token
    const refreshRes = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', session1.cookieHeader)
      .set('X-CSRF-Token', session1.csrfToken);
    assert.equal(refreshRes.status, 200);
    assert.ok(refreshRes.body.data.accessToken);
    const session2 = parseCookies(refreshRes);
    assert.notEqual(session2.refreshToken, session1.refreshToken);

    // Reusing old rotated refresh token triggers reuse detection (401) and revokes session2 too!
    const replayRes = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', session1.cookieHeader)
      .set('X-CSRF-Token', session1.csrfToken);
    assert.equal(replayRes.status, 401);
    assert.match(replayRes.body.message, /reuse detected/i);

    const revokedSession2 = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', session2.cookieHeader)
      .set('X-CSRF-Token', session2.csrfToken);
    assert.equal(revokedSession2.status, 401);

    // Fresh login + logout revokes session
    const login2 = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alice@university.edu', password: 'Password123!' });
    const s3 = parseCookies(login2);

    await request(app)
      .post('/api/auth/logout')
      .set('Cookie', s3.cookieHeader)
      .set('X-CSRF-Token', s3.csrfToken)
      .expect(200);

    const afterLogout = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', s3.cookieHeader)
      .set('X-CSRF-Token', s3.csrfToken);
    assert.equal(afterLogout.status, 401);
  });

  it('supports forgot-password, reset-password, and change-password while invalidating old sessions', async () => {
    clearTestMailOutbox();
    const forgotRes = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'alice@university.edu' });
    assert.equal(forgotRes.status, 200);

    // Unknown email returns same generic 200 to prevent enumeration
    const unknownForgot = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'nobody@example.org' });
    assert.equal(unknownForgot.status, 200);

    const resetMail = getTestMailOutbox().find((m) => m.to === 'alice@university.edu');
    const resetToken = resetMail.text.match(/:\s*([a-f0-9]{64})/i)[1];

    await request(app)
      .post('/api/auth/reset-password')
      .send({ token: resetToken, password: 'NewPassword123!' })
      .expect(200);

    // Old accessToken must now be rejected (tokenVersion incremented)
    const oldTokenCheck = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${authorOneToken}`);
    assert.equal(oldTokenCheck.status, 401);

    // Login with new password & test change-password
    const loginNew = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alice@university.edu', password: 'NewPassword123!' });
    assert.equal(loginNew.status, 200);
    authorOneToken = loginNew.body.data.accessToken;

    await request(app)
      .post('/api/auth/change-password')
      .set('Authorization', `Bearer ${authorOneToken}`)
      .send({ currentPassword: 'NewPassword123!', newPassword: 'FinalPassword123!' })
      .expect(200);

    const relogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alice@university.edu', password: 'FinalPassword123!' });
    assert.equal(relogin.status, 200);
    authorOneToken = relogin.body.data.accessToken;
  });

  it('enforces RBAC, resource ownership, double-blind manuscript filtering, and account deactivation', async () => {
    // Register second author
    const reg2 = await request(app).post('/api/auth/register').send({
      name: 'Bob Author',
      email: 'bob@university.edu',
      password: 'Password123!',
    });
    authorTwoToken = reg2.body.data.accessToken;

    // Create editor, eic, assigned reviewer, unassigned reviewer via Super Admin
    const createStaff = async (name, email, role) => {
      const r = await request(app)
        .post('/api/v1/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name, email, password: 'Password123!', role });
      assert.equal(r.status, 201);
      const login = await request(app).post('/api/auth/login').send({ email, password: 'Password123!' });
      return { id: r.body.data._id, token: login.body.data.accessToken };
    };

    const editor = await createStaff('Sec Editor', 'sec-editor@example.org', 'editor');
    const eic = await createStaff('Sec EIC', 'sec-eic@example.org', 'editor_in_chief');
    const rev1 = await createStaff('Sec Reviewer 1', 'sec-rev1@example.org', 'reviewer');
    const rev2 = await createStaff('Sec Reviewer 2', 'sec-rev2@example.org', 'reviewer');

    editorToken = editor.token;
    eicToken = eic.token;
    reviewerToken = rev1.token;
    unassignedReviewerToken = rev2.token;

    // Author 1 submits manuscript
    const msRes = await request(app)
      .post('/api/v1/manuscripts')
      .set('Authorization', `Bearer ${authorOneToken}`)
      .send({
        title: 'Confidential Double-Blind Study',
        abstract: 'Detailed empirical evaluation of security governance mechanisms.',
        keywords: ['security', 'governance'],
        category: 'Policy',
        authors: [{ name: 'Dr. Alice Author', email: 'alice@university.edu', isCorresponding: true }],
        files: {
          blindedManuscript: { storageKey: 'manuscripts/sec/blinded.pdf', originalName: 'blinded.pdf', sizeBytes: 1000 },
          titlePage: { storageKey: 'manuscripts/sec/title.pdf', originalName: 'title.pdf', sizeBytes: 500 },
        },
      });
    assert.equal(msRes.status, 201);
    authorOneManuscriptId = msRes.body.data._id;

    // Author 2 cannot access Author 1's manuscript -> 403
    await request(app)
      .get(`/api/v1/manuscripts/${authorOneManuscriptId}`)
      .set('Authorization', `Bearer ${authorTwoToken}`)
      .expect(403);

    // Author cannot list system users -> 403
    await request(app)
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${authorOneToken}`)
      .expect(403);

    // Unassigned editor cannot transition manuscript -> 403
    await request(app)
      .patch(`/api/v1/manuscripts/${authorOneManuscriptId}/status`)
      .set('Authorization', `Bearer ${editorToken}`)
      .send({ status: 'initial_screening' })
      .expect(403);

    // EIC assigns editor and transitions to initial_screening -> under_review
    await request(app)
      .patch(`/api/v1/manuscripts/${authorOneManuscriptId}/status`)
      .set('Authorization', `Bearer ${eicToken}`)
      .send({ status: 'initial_screening', assignedEditor: editor.id })
      .expect(200);

    await request(app)
      .patch(`/api/v1/manuscripts/${authorOneManuscriptId}/status`)
      .set('Authorization', `Bearer ${editorToken}`)
      .send({ status: 'under_review' })
      .expect(200);

    // Editor cannot issue final 'accepted' decision -> 403
    await request(app)
      .patch(`/api/v1/manuscripts/${authorOneManuscriptId}/status`)
      .set('Authorization', `Bearer ${editorToken}`)
      .send({ status: 'accepted' })
      .expect(403);

    // Assign rev1 only
    await request(app)
      .post(`/api/v1/manuscripts/${authorOneManuscriptId}/assign-reviewer`)
      .set('Authorization', `Bearer ${editorToken}`)
      .send({ reviewerId: rev1.id })
      .expect(200);

    // Unassigned reviewer cannot view or review manuscript -> 403
    await request(app)
      .get(`/api/v1/manuscripts/${authorOneManuscriptId}`)
      .set('Authorization', `Bearer ${unassignedReviewerToken}`)
      .expect(403);

    await request(app)
      .post('/api/v1/reviews')
      .set('Authorization', `Bearer ${unassignedReviewerToken}`)
      .send({
        manuscript: authorOneManuscriptId,
        recommendation: 'accept',
        commentsToAuthor: 'Attempted unauthorized review.',
      })
      .expect(403);

    // Assigned reviewer views manuscript: double-blind fields stripped
    const revView = await request(app)
      .get(`/api/v1/manuscripts/${authorOneManuscriptId}`)
      .set('Authorization', `Bearer ${reviewerToken}`);
    assert.equal(revView.status, 200);
    assert.equal(revView.body.data.authors, undefined);
    assert.equal(revView.body.data.correspondingAuthor, undefined);
    assert.equal(revView.body.data.files.titlePage, undefined);
    assert.ok(revView.body.data.files.blindedManuscript);

    // Deactivate rev1 account -> immediate 403 on API call and login
    await request(app)
      .patch(`/api/v1/users/${rev1.id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false })
      .expect(200);

    await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${reviewerToken}`)
      .expect(403);

    await request(app)
      .post('/api/auth/login')
      .send({ email: 'sec-rev1@example.org', password: 'Password123!' })
      .expect(403);
  });

  it('enforces rate limiting (429 Too Many Requests) on authentication endpoints', async () => {
    const rateLimitedApp = createApp();
    let lastStatus = 200;
    for (let i = 0; i < 32; i += 1) {
      const r = await request(rateLimitedApp)
        .post('/api/auth/forgot-password')
        .send({ email: 'ratelimit@example.org' });
      lastStatus = r.status;
      if (lastStatus === 429) break;
    }
    assert.equal(lastStatus, 429);
  });
});
