import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import mongoose from 'mongoose';
import {
  Announcement,
  Article,
  AuditLog,
  ContactEnquiry,
  EditorialMember,
  FAQ,
  JournalContent,
  JournalIssue,
  Manuscript,
  Notification,
  Review,
  User,
} from '../src/models/index.js';

describe('Mongoose Model Validation & Serialization (All 12 Models)', () => {
  const sampleObjectId = new mongoose.Types.ObjectId();

  it('User validates fields and strips passwordHash from JSON', () => {
    const invalidUser = new User({ name: 'A', email: 'bad-email', passwordHash: 'hash' });
    const err = invalidUser.validateSync();
    assert.ok(err.errors.name);
    assert.ok(err.errors.email);

    const validUser = new User({
      name: 'Dr. Jane Researcher',
      email: 'jane@university.edu',
      passwordHash: '$2a$12$hashedpasswordvalue',
      role: 'reviewer',
      expertise: ['Governance', 'Public Policy', 'Governance'],
      orcid: '0000-0002-1825-0097',
    });
    assert.equal(validUser.validateSync(), undefined);
    assert.deepEqual(validUser.expertise, ['Governance', 'Public Policy']);
    const json = validUser.toJSON();
    assert.equal(json.passwordHash, undefined);
  });

  it('JournalContent enforces valid section and kebab-case slug', () => {
    const invalid = new JournalContent({
      section: 'invalid_section',
      title: 'About',
      content: 'Body',
      slug: 'Not Valid Slug!',
    });
    const err = invalid.validateSync();
    assert.ok(err.errors.section);
    assert.ok(err.errors.slug);

    const valid = new JournalContent({
      section: 'about',
      title: 'About the Journal',
      content: '[PLACEHOLDER] Journal overview',
      slug: 'about-the-journal',
      published: true,
      updatedBy: sampleObjectId,
    });
    assert.equal(valid.validateSync(), undefined);
  });

  it('EditorialMember enforces email visibility control via showEmail', () => {
    const hiddenEmailMember = new EditorialMember({
      name: 'Prof. Sample Editor',
      designation: 'Associate Editor',
      affiliation: 'Sample University',
      email: 'private@university.edu',
      showEmail: false,
    });
    assert.equal(hiddenEmailMember.validateSync(), undefined);
    assert.equal(hiddenEmailMember.toJSON().email, undefined);

    const publicEmailMember = new EditorialMember({
      name: 'Prof. Public Editor',
      designation: 'Editor-in-Chief',
      affiliation: 'Sample University',
      email: 'eic@university.edu',
      showEmail: true,
    });
    assert.equal(publicEmailMember.toJSON().email, 'eic@university.edu');
  });

  it('Manuscript requires blindedManuscript file, authors, and keywords', () => {
    const invalid = new Manuscript({
      manuscriptId: 'JMS-2026-001',
      title: 'Sample Study',
      abstract: 'Abstract content here.',
      category: 'Policy',
      correspondingAuthor: sampleObjectId,
      keywords: [],
      authors: [],
    });
    const err = invalid.validateSync();
    assert.ok(err.errors.keywords);
    assert.ok(err.errors.authors);
    assert.ok(err.errors['files.blindedManuscript']);

    const valid = new Manuscript({
      manuscriptId: 'JMS-2026-001',
      title: 'Empirical Study of Digital Governance',
      abstract: 'A comprehensive study examining municipal governance metrics.',
      keywords: ['governance', 'digital'],
      category: 'Public Administration',
      authors: [{ name: 'Dr. Author', email: 'author@univ.edu', isCorresponding: true }],
      correspondingAuthor: sampleObjectId,
      files: {
        blindedManuscript: {
          storageKey: 'manuscripts/jms-2026-001/blinded.pdf',
          originalName: 'blinded.pdf',
          mimeType: 'application/pdf',
          sizeBytes: 204800,
        },
      },
    });
    assert.equal(valid.validateSync(), undefined);
  });

  it('Review validates recommendation enum and score bounds', () => {
    const invalid = new Review({
      manuscript: sampleObjectId,
      reviewer: sampleObjectId,
      recommendation: 'unknown',
      commentsToAuthor: 'Feedback',
      scores: { originality: 8 },
    });
    const err = invalid.validateSync();
    assert.ok(err.errors.recommendation);
    assert.ok(err.errors['scores.originality']);

    const valid = new Review({
      manuscript: sampleObjectId,
      reviewer: sampleObjectId,
      recommendation: 'minor_revision',
      commentsToAuthor: 'Please clarify methodology in Section 3.',
      confidentialComments: 'Confidential note to editor.',
      scores: { originality: 4, methodology: 4, clarity: 5, significance: 4 },
    });
    assert.equal(valid.validateSync(), undefined);
  });

  it('JournalIssue and Article validate publication metadata and references', () => {
    const issue = new JournalIssue({
      volume: 1,
      issueNumber: 1,
      publicationYear: 2026,
      title: 'Inaugural Issue',
      status: 'published',
    });
    assert.equal(issue.validateSync(), undefined);

    const article = new Article({
      manuscript: sampleObjectId,
      journalIssue: issue._id,
      title: 'Published Research Article',
      abstract: 'Structured abstract of the published article.',
      authors: [{ name: 'Dr. Author', affiliation: 'Sample Institute' }],
      keywords: ['research'],
      DOI: '10.1234/placeholder.2026.001',
      PDF: { storageKey: 'articles/2026/001.pdf', originalName: '001.pdf', sizeBytes: 512000 },
    });
    assert.equal(article.validateSync(), undefined);
  });

  it('FAQ, Announcement, ContactEnquiry, Notification, and AuditLog validate cleanly', () => {
    const faq = new FAQ({ question: 'How to submit?', answer: 'Use the Author Portal.' });
    const announcement = new Announcement({
      title: 'Call for Papers 2026',
      content: 'Submissions open for Vol 1.',
      category: 'call_for_papers',
    });
    const enquiry = new ContactEnquiry({
      referenceCode: 'ENQ-2026-AB12CD',
      name: 'Reader',
      email: 'reader@example.org',
      subject: 'Submission question',
      message: 'Please confirm formatting template requirements.',
    });
    const notification = new Notification({
      recipient: sampleObjectId,
      type: 'manuscript_submitted',
      title: 'Submission Received',
      message: 'Your manuscript was received.',
    });
    const audit = new AuditLog({
      actor: sampleObjectId,
      actorRole: 'author',
      action: 'MANUSCRIPT_CREATED',
      entityType: 'Manuscript',
      entityId: sampleObjectId,
    });

    assert.equal(faq.validateSync(), undefined);
    assert.equal(announcement.validateSync(), undefined);
    assert.equal(enquiry.validateSync(), undefined);
    assert.equal(notification.validateSync(), undefined);
    assert.equal(audit.validateSync(), undefined);
  });
});
