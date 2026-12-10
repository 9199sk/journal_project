import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import bcrypt from 'bcryptjs';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { User } from '../src/models/User.js';

const extractCookies = (res) => {
  const raw = res.headers['set-cookie'] || [];
  const cookieHeader = raw.map((c) => c.split(';')[0]).join('; ');
  const csrfMatch = cookieHeader.match(/jms_csrf_token=([^;]+)/);
  return {
    cookieHeader,
    csrfToken: csrfMatch ? csrfMatch[1] : '',
  };
};

describe('Backend Models, Transactions & REST API Integration', { timeout: 120000 }, () => {
  let replSet;
  const app = createApp();

  let adminToken;
  let authorToken;
  let editorToken;
  let eicToken;
  let reviewerToken;

  let authorId;
  let editorId;
  let reviewerId;
  let manuscriptDbId;
  let issueId;

  before(async () => {
    replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
    await mongoose.connect(replSet.getUri());

    // Seed initial Super Admin directly in DB for test bootstrap
    const passwordHash = await bcrypt.hash('AdminPass123!', 10);
    await User.create({
      name: 'Super Admin',
      email: 'superadmin@example.org',
      passwordHash,
      role: 'super_admin',
      isActive: true,
      emailVerified: true,
    });

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'superadmin@example.org', password: 'AdminPass123!' });
    assert.equal(loginRes.status, 200);
    adminToken = loginRes.body.data.accessToken;
  });

  after(async () => {
    await mongoose.disconnect();
    if (replSet) {
      await replSet.stop();
    }
  });

  it('creates Users (author, editor, eic, reviewer) via Super Admin and paginates without passwordHash', async () => {
    const users = [
      { name: 'Author One', email: 'author1@example.org', password: 'Password123!', role: 'author', affiliation: 'Univ A' },
      { name: 'Editor One', email: 'editor1@example.org', password: 'Password123!', role: 'editor', affiliation: 'Univ B' },
      { name: 'Chief Editor', email: 'eic1@example.org', password: 'Password123!', role: 'editor_in_chief', affiliation: 'Univ C' },
      { name: 'Reviewer One', email: 'reviewer1@example.org', password: 'Password123!', role: 'reviewer', expertise: ['Governance'] },
    ];

    const created = [];
    for (const u of users) {
      const res = await request(app)
        .post('/api/v1/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(u);
      assert.equal(res.status, 201);
      assert.equal(res.body.data.passwordHash, undefined);
      created.push(res.body.data);
    }

    authorId = created[0]._id;
    editorId = created[1]._id;
    reviewerId = created[3]._id;

    const loginRole = async (email) => {
      const r = await request(app).post('/api/auth/login').send({ email, password: 'Password123!' });
      assert.equal(r.status, 200);
      return r.body.data.accessToken;
    };

    authorToken = await loginRole('author1@example.org');
    editorToken = await loginRole('editor1@example.org');
    eicToken = await loginRole('eic1@example.org');
    reviewerToken = await loginRole('reviewer1@example.org');

    const listRes = await request(app)
      .get('/api/v1/users?page=1&limit=2')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.data.length, 2);
    assert.equal(listRes.body.meta.totalItems, 5);
    assert.equal(listRes.body.meta.hasNextPage, true);
  });

  it('manages JournalContent, EditorialMember email visibility, FAQ, Announcement, and ContactEnquiry', async () => {
    const contentRes = await request(app)
      .post('/api/v1/journal-contents')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        section: 'about',
        title: 'About the Journal',
        content: '[PLACEHOLDER] Scholarly mission statement.',
        slug: 'about',
        published: true,
        updatedBy: editorId,
      });
    assert.equal(contentRes.status, 201);

    const slugRes = await request(app).get('/api/v1/journal-contents/about');
    assert.equal(slugRes.status, 200);
    assert.equal(slugRes.body.data.slug, 'about');

    const hiddenMember = await request(app)
      .post('/api/v1/editorial-members')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Dr. Private',
        designation: 'Associate Editor',
        affiliation: 'Institute X',
        email: 'hidden@institute.edu',
        showEmail: false,
      });
    assert.equal(hiddenMember.status, 201);
    assert.equal(hiddenMember.body.data.email, undefined);

    const faqRes = await request(app)
      .post('/api/v1/faqs')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        question: 'What file formats are accepted?',
        answer: 'PDF and DOCX.',
      });
    assert.equal(faqRes.status, 201);

    const annRes = await request(app)
      .post('/api/v1/announcements')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Call for Papers',
        content: 'Open for upcoming issue.',
        category: 'call_for_papers',
      });
    assert.equal(annRes.status, 201);

    const enqRes = await request(app).post('/api/v1/enquiries').send({
      name: 'Inquirer',
      email: 'inquirer@example.org',
      subject: 'Review timeline',
      message: 'How long does initial editorial screening typically take?',
    });
    assert.equal(enqRes.status, 201);
    assert.match(enqRes.body.data.referenceCode, /^ENQ-\d{4}-/);
  });

  it('executes transactional Manuscript submission, status transitions, reviewer assignment, and Review workflow', async () => {
    const msRes = await request(app)
      .post('/api/v1/manuscripts')
      .set('Authorization', `Bearer ${authorToken}`)
      .send({
        title: 'Institutional Reform in Public Systems',
        abstract: 'An empirical analysis of municipal governance reforms across regions.',
        keywords: ['governance', 'reform'],
        category: 'Public Policy',
        authors: [{ name: 'Author One', email: 'author1@example.org', isCorresponding: true }],
        files: {
          blindedManuscript: {
            storageKey: 'manuscripts/test/blinded.pdf',
            originalName: 'blinded.pdf',
            mimeType: 'application/pdf',
            sizeBytes: 120000,
          },
        },
      });
    assert.equal(msRes.status, 201);
    manuscriptDbId = msRes.body.data._id;

    // Invalid transition blocked by EIC (submitted -> published directly is invalid)
    const badTransition = await request(app)
      .patch(`/api/v1/manuscripts/${manuscriptDbId}/status`)
      .set('Authorization', `Bearer ${eicToken}`)
      .send({ status: 'published' });
    assert.equal(badTransition.status, 409);

    // EIC moves to initial_screening & assigns editor
    await request(app)
      .patch(`/api/v1/manuscripts/${manuscriptDbId}/status`)
      .set('Authorization', `Bearer ${eicToken}`)
      .send({ status: 'initial_screening', assignedEditor: editorId })
      .expect(200);

    // Assigned Editor moves to under_review & assigns reviewer
    await request(app)
      .patch(`/api/v1/manuscripts/${manuscriptDbId}/status`)
      .set('Authorization', `Bearer ${editorToken}`)
      .send({ status: 'under_review' })
      .expect(200);

    await request(app)
      .post(`/api/v1/manuscripts/${manuscriptDbId}/assign-reviewer`)
      .set('Authorization', `Bearer ${editorToken}`)
      .send({ reviewerId })
      .expect(200);

    // Reviewer submits review transactionally
    const reviewRes = await request(app)
      .post('/api/v1/reviews')
      .set('Authorization', `Bearer ${reviewerToken}`)
      .send({
        manuscript: manuscriptDbId,
        recommendation: 'accept',
        commentsToAuthor: 'Strong empirical analysis and clear policy implications.',
        confidentialComments: 'Confidential: ready for acceptance.',
        scores: { originality: 5, methodology: 4, clarity: 5, significance: 5 },
      });
    assert.equal(reviewRes.status, 201);

    // Author views reviews: confidentialComments and reviewer identity must be stripped
    const authorReviews = await request(app)
      .get(`/api/v1/reviews/manuscript/${manuscriptDbId}`)
      .set('Authorization', `Bearer ${authorToken}`);
    assert.equal(authorReviews.status, 200);
    assert.equal(authorReviews.body.data[0].confidentialComments, undefined);
    assert.equal(authorReviews.body.data[0].reviewer, undefined);
  });

  it('creates JournalIssue and transactionally publishes Article + updates Manuscript + logs Audit/Notification', async () => {
    const issueRes = await request(app)
      .post('/api/v1/issues')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        volume: 1,
        issueNumber: 1,
        publicationYear: 2026,
        title: 'Volume 1, Issue 1 (Placeholder)',
        status: 'published',
        isCurrentIssue: true,
      });
    assert.equal(issueRes.status, 201);
    issueId = issueRes.body.data._id;

    // Cannot publish manuscript while still under_review (transaction aborts cleanly)
    const prematurePublish = await request(app)
      .post('/api/v1/articles/publish')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        manuscript: manuscriptDbId,
        journalIssue: issueId,
        title: 'Institutional Reform in Public Systems',
        abstract: 'An empirical analysis of municipal governance reforms across regions.',
        authors: [{ name: 'Author One', affiliation: 'Univ A' }],
        PDF: { storageKey: 'articles/vol1/art1.pdf', originalName: 'art1.pdf', sizeBytes: 400000 },
      });
    assert.equal(prematurePublish.status, 409);

    // Assigned editor marks reviews_completed, then EIC accepts
    await request(app)
      .patch(`/api/v1/manuscripts/${manuscriptDbId}/status`)
      .set('Authorization', `Bearer ${editorToken}`)
      .send({ status: 'reviews_completed' })
      .expect(200);
    await request(app)
      .patch(`/api/v1/manuscripts/${manuscriptDbId}/status`)
      .set('Authorization', `Bearer ${eicToken}`)
      .send({ status: 'accepted' })
      .expect(200);

    // Publish article transactionally
    const publishRes = await request(app)
      .post('/api/v1/articles/publish')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        manuscript: manuscriptDbId,
        journalIssue: issueId,
        title: 'Institutional Reform in Public Systems',
        abstract: 'An empirical analysis of municipal governance reforms across regions.',
        authors: [{ name: 'Author One', affiliation: 'Univ A' }],
        keywords: ['governance', 'reform'],
        PDF: { storageKey: 'articles/vol1/art1.pdf', originalName: 'art1.pdf', sizeBytes: 400000 },
        pageStart: 1,
        pageEnd: 18,
      });
    assert.equal(publishRes.status, 201);

    // Confirm Manuscript status updated to published
    const msCheck = await request(app)
      .get(`/api/v1/manuscripts/${manuscriptDbId}`)
      .set('Authorization', `Bearer ${authorToken}`);
    assert.equal(msCheck.body.data.status, 'published');

    // Confirm Current Issue endpoint returns the issue + published article
    const currentIssueRes = await request(app).get('/api/v1/issues/current');
    assert.equal(currentIssueRes.status, 200);
    assert.equal(currentIssueRes.body.data.articles.length, 1);

    // Confirm Notifications & AuditLogs were written
    const notifRes = await request(app)
      .get('/api/v1/notifications')
      .set('Authorization', `Bearer ${authorToken}`);
    assert.equal(notifRes.status, 200);
    assert.ok(notifRes.body.data.length >= 2);

    const auditRes = await request(app)
      .get('/api/v1/audit-logs')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(auditRes.status, 200);
    assert.ok(auditRes.body.data.length >= 3);
  });

  it('returns 422 validation error on invalid ObjectId or malformed request payload', async () => {
    const res = await request(app)
      .get('/api/v1/manuscripts/not-an-object-id')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(res.status, 422);
    assert.equal(res.body.success, false);
  });

  // Keep helper referenced so lint doesn't flag unused
  void extractCookies;
});
