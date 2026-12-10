import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { ROLES } from '../constants/roles.js';
import {
  buildSamplePdfBuffer,
  DEMO_ANNOUNCEMENTS,
  DEMO_DOCUMENTS,
  DEMO_EDITORIAL_MEMBERS,
  DEMO_FAQS,
  DEMO_JOURNAL_CONTENTS,
} from '../data/demoSeedData.js';
import { Announcement } from '../models/Announcement.js';
import { Document } from '../models/Document.js';
import { EditorialMember } from '../models/EditorialMember.js';
import { FAQ } from '../models/FAQ.js';
import { JournalContent } from '../models/JournalContent.js';
import { User } from '../models/User.js';
import { getDocumentStorageDir } from '../services/document.service.js';

export const seedDemoRecordsIfEmpty = async () => {
  // Ensure a system uploader user exists if Document needs uploadedBy
  let uploader = await User.findOne({ role: ROLES.SUPER_ADMIN });
  if (!uploader && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
    uploader = await User.create({
      name: process.env.ADMIN_NAME || 'Journal Administrator',
      email: process.env.ADMIN_EMAIL,
      passwordHash,
      role: ROLES.SUPER_ADMIN,
      isActive: true,
      emailVerified: true,
    });
    console.info(`[seed] Bootstrapped Super Admin from env: ${uploader.email}`);
  } else if (!uploader) {
    // Internal non-login system seed owner for sample Document.uploadedBy reference
    const randomHash = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10);
    uploader = await User.findOne({ email: 'system-seed@journal.local' });
    if (!uploader) {
      uploader = await User.create({
        name: 'System Seed Owner',
        email: 'system-seed@journal.local',
        passwordHash: randomHash,
        role: ROLES.SUPER_ADMIN,
        isActive: false,
        emailVerified: false,
      });
    }
  }

  if ((await JournalContent.countDocuments()) === 0) {
    await JournalContent.insertMany(DEMO_JOURNAL_CONTENTS);
    console.info(`[seed] Seeded ${DEMO_JOURNAL_CONTENTS.length} JournalContent demo sections.`);
  }

  if ((await EditorialMember.countDocuments()) === 0) {
    await EditorialMember.insertMany(DEMO_EDITORIAL_MEMBERS);
    console.info(`[seed] Seeded ${DEMO_EDITORIAL_MEMBERS.length} EditorialMember demo profiles.`);
  }

  if ((await FAQ.countDocuments()) === 0) {
    await FAQ.insertMany(DEMO_FAQS);
    console.info(`[seed] Seeded ${DEMO_FAQS.length} FAQ demo entries.`);
  }

  if ((await Announcement.countDocuments()) === 0) {
    await Announcement.insertMany(DEMO_ANNOUNCEMENTS);
    console.info(`[seed] Seeded ${DEMO_ANNOUNCEMENTS.length} Announcement demo entries.`);
  }

  if ((await Document.countDocuments()) === 0) {
    const storageDir = getDocumentStorageDir();
    await fs.mkdir(storageDir, { recursive: true });

    for (let i = 0; i < DEMO_DOCUMENTS.length; i += 1) {
      const item = DEMO_DOCUMENTS[i];
      const pdfBuffer = buildSamplePdfBuffer(item);
      const filename = `demo-doc-${i + 1}-${Date.now()}.pdf`;
      const storagePath = path.join(storageDir, filename);
      await fs.writeFile(storagePath, pdfBuffer);

      await Document.create({
        ...item,
        publishedAt: item.isPublished ? new Date() : null,
        uploadedBy: uploader._id,
        file: {
          filename,
          originalName: `demo-paper-${i + 1}.pdf`,
          mimeType: 'application/pdf',
          sizeBytes: pdfBuffer.length,
          storagePath,
        },
      });
    }
    console.info(`[seed] Seeded ${DEMO_DOCUMENTS.length} demo PDF Document records.`);
  }
};

const isExecutedDirectly =
  process.argv[1] && path.resolve(process.argv[1]).endsWith(path.join('seeds', 'seedDemoData.js'));

if (isExecutedDirectly) {
  connectDatabase()
    .then(() => seedDemoRecordsIfEmpty())
    .then(() => {
      console.info('[seed] Demo data seeding completed.');
      return disconnectDatabase();
    })
    .catch(async (err) => {
      console.error('[seed] Failed:', err);
      await disconnectDatabase().catch(() => {});
      process.exit(1);
    });
}
