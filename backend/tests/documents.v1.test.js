import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import bcrypt from 'bcryptjs';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { User } from '../src/models/User.js';
import { seedDemoRecordsIfEmpty } from '../src/seeds/seedDemoData.js';

const SAMPLE_PDF_BUFFER = Buffer.from(
  '%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n',
  'ascii'
);

describe('Version 1 MVP — Admin & Public Research Document Management', { timeout: 120000 }, () => {
  let replSet;
  let tempUploadDir;
  let adminToken;
  let authorToken;
  let uploadedDocId;
  const app = createApp();

  before(async () => {
    tempUploadDir = await fs.mkdtemp(path.join(os.tmpdir(), 'jms-v1-docs-'));
    process.env.UPLOAD_DIR = tempUploadDir;

    replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
    await mongoose.connect(replSet.getUri());

    const passwordHash = await bcrypt.hash('AdminPass123!', 10);
    await User.create({
      name: 'V1 Admin',
      email: 'v1-admin@example.org',
      passwordHash,
      role: 'super_admin',
      isActive: true,
      emailVerified: true,
    });

    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'v1-admin@example.org', password: 'AdminPass123!' });
    assert.equal(adminLogin.status, 200);
    adminToken = adminLogin.body.data.accessToken;

    const authorReg = await request(app).post('/api/auth/register').send({
      name: 'Regular Author',
      email: 'v1-author@example.org',
      password: 'Password123!',
    });
    assert.equal(authorReg.status, 201);
    authorToken = authorReg.body.data.accessToken;
  });

  after(async () => {
    await mongoose.disconnect();
    if (replSet) await replSet.stop();
    if (tempUploadDir) {
      await fs.rm(tempUploadDir, { recursive: true, force: true });
    }
    delete process.env.UPLOAD_DIR;
  });

  it('blocks unauthorized users from admin document routes', async () => {
    await request(app).get('/api/admin/documents').expect(401);
    await request(app)
      .get('/api/admin/documents')
      .set('Authorization', `Bearer ${authorToken}`)
      .expect(403);
  });

  it('rejects non-PDF files and invalid PDF magic bytes on upload', async () => {
    await request(app)
      .post('/api/admin/documents')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('title', 'Invalid Upload')
      .field('abstract', 'Should fail because file is not a PDF.')
      .field('authorName', 'Test Author')
      .field('publicationYear', '2026')
      .field('category', 'Policy')
      .attach('pdf', Buffer.from('not a pdf'), {
        filename: 'fake.pdf',
        contentType: 'application/pdf',
      })
      .expect(400);

    await request(app)
      .post('/api/admin/documents')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('title', 'Text File Upload')
      .field('abstract', 'Should fail MIME filter check.')
      .field('authorName', 'Test Author')
      .field('publicationYear', '2026')
      .field('category', 'Policy')
      .attach('pdf', Buffer.from('plain text'), {
        filename: 'notes.txt',
        contentType: 'text/plain',
      })
      .expect(400);
  });

  it('uploads PDF privately, keeps unpublished hidden publicly, then publishes, streams, unpublishes, and deletes', async () => {
    const uploadRes = await request(app)
      .post('/api/admin/documents')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('title', 'Public Sector Accountability in 2026')
      .field('abstract', 'Empirical research examining administrative accountability mechanisms.')
      .field('authorName', 'Dr. Sample Researcher')
      .field('publicationYear', '2026')
      .field('category', 'Governance')
      .field('volume', '1')
      .field('issueNumber', '1')
      .field('isCurrentIssue', 'true')
      .field('isPublished', 'false')
      .attach('pdf', SAMPLE_PDF_BUFFER, {
        filename: 'research-paper.pdf',
        contentType: 'application/pdf',
      });

    assert.equal(uploadRes.status, 201);
    assert.equal(uploadRes.body.data.isPublished, false);
    assert.equal(uploadRes.body.data.file.storagePath, undefined);
    uploadedDocId = uploadRes.body.data._id;

    // Unpublished document MUST NOT appear publicly
    const pubListBefore = await request(app).get('/api/documents/published');
    assert.equal(pubListBefore.status, 200);
    assert.equal(pubListBefore.body.data.length, 0);

    await request(app).get(`/api/documents/published/${uploadedDocId}`).expect(404);
    await request(app).get(`/api/documents/published/${uploadedDocId}/download`).expect(404);

    // Admin CAN preview unpublished document
    const adminPreview = await request(app)
      .get(`/api/admin/documents/${uploadedDocId}/preview`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminPreview.status, 200);
    assert.equal(adminPreview.headers['content-type'], 'application/pdf');

    // Publish document
    const pubRes = await request(app)
      .patch(`/api/admin/documents/${uploadedDocId}/publish`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(pubRes.status, 200);
    assert.equal(pubRes.body.data.isPublished, true);

    // Appears in Current Issue & Archives grouped by year
    const currentIssueRes = await request(app).get('/api/documents/published/current-issue');
    assert.equal(currentIssueRes.status, 200);
    assert.equal(currentIssueRes.body.data.length, 1);

    const archivesRes = await request(app).get('/api/documents/published/archives');
    assert.equal(archivesRes.status, 200);
    assert.equal(archivesRes.body.data[0].year, 2026);
    assert.equal(archivesRes.body.data[0].documents.length, 1);

    // Public PDF download succeeds and increments downloadCount
    const dlRes = await request(app).get(`/api/documents/published/${uploadedDocId}/download`);
    assert.equal(dlRes.status, 200);
    assert.equal(dlRes.headers['content-type'], 'application/pdf');

    const statsRes = await request(app)
      .get('/api/admin/documents/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.body.data.totalDocuments, 1);
    assert.equal(statsRes.body.data.publishedDocuments, 1);
    assert.equal(statsRes.body.data.totalDownloads, 1);

    // Unpublish removes from public listing
    await request(app)
      .patch(`/api/admin/documents/${uploadedDocId}/unpublish`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    await request(app).get(`/api/documents/published/${uploadedDocId}`).expect(404);

    // Delete removes DB record and file on disk
    await request(app)
      .delete(`/api/admin/documents/${uploadedDocId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    const filesLeft = await fs.readdir(tempUploadDir);
    assert.equal(filesLeft.length, 0);
  });

  it('seeds complete backend demo data (JournalContent, EditorialMember, FAQ, Announcement, and demo PDFs)', async () => {
    await seedDemoRecordsIfEmpty();

    const contentsRes = await request(app).get('/api/journal-contents');
    assert.equal(contentsRes.status, 200);
    assert.ok(contentsRes.body.data.length >= 8);

    const membersRes = await request(app).get('/api/editorial-members?boardType=editorial_board');
    assert.equal(membersRes.status, 200);
    assert.ok(membersRes.body.data.length >= 4);
    assert.ok(membersRes.body.data[0].image.startsWith('/demo-avatars/'));

    const pubDocsRes = await request(app).get('/api/documents/published');
    assert.equal(pubDocsRes.status, 200);
    assert.equal(pubDocsRes.body.data.length, 3);

    const adminDocsRes = await request(app)
      .get('/api/admin/documents')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminDocsRes.status, 200);
    assert.equal(adminDocsRes.body.data.length, 4);
  });
});
