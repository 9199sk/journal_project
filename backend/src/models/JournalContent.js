import mongoose from 'mongoose';

export const JOURNAL_SECTIONS = Object.freeze([
  'home',
  'editor_desk',
  'about',
  'aims_and_scope',
  'author_guidelines',
  'publication_ethics',
  'peer_review_policy',
  'copyright_policy',
  'open_access_policy',
  'submit_manuscript_info',
]);

const journalContentSchema = new mongoose.Schema(
  {
    section: {
      type: String,
      required: [true, 'Content section is required.'],
      enum: {
        values: JOURNAL_SECTIONS,
        message: 'Unsupported journal content section: {VALUE}.',
      },
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Content title is required.'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters.'],
    },
    content: {
      type: String,
      required: [true, 'Content body is required.'],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Slug is required.'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase kebab-case.'],
    },
    published: {
      type: Boolean,
      default: false,
      index: true,
    },
    isPlaceholder: {
      type: Boolean,
      default: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

journalContentSchema.index({ section: 1, published: 1 });

export const JournalContent = mongoose.model('JournalContent', journalContentSchema);
