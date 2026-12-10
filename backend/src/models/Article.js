import mongoose from 'mongoose';
import { fileRefSchema, ORCID_REGEX } from './commonSchemas.js';

const articleAuthorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Author name is required.'],
      trim: true,
    },
    affiliation: {
      type: String,
      trim: true,
      default: '',
    },
    orcid: {
      type: String,
      trim: true,
      validate: {
        validator: (val) => !val || ORCID_REGEX.test(val),
        message: 'Invalid ORCID format.',
      },
    },
    isCorresponding: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

const articleSchema = new mongoose.Schema(
  {
    manuscript: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Manuscript',
      default: null,
    },
    title: {
      type: String,
      required: [true, 'Article title is required.'],
      trim: true,
      maxlength: [300, 'Title cannot exceed 300 characters.'],
    },
    abstract: {
      type: String,
      required: [true, 'Article abstract is required.'],
      trim: true,
      maxlength: [5000, 'Abstract cannot exceed 5000 characters.'],
    },
    authors: {
      type: [articleAuthorSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one author is required.',
      },
    },
    keywords: {
      type: [String],
      default: [],
    },
    DOI: {
      type: String,
      trim: true,
    },
    PDF: {
      type: fileRefSchema,
      required: [true, 'Published article PDF reference is required.'],
    },
    journalIssue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JournalIssue',
      required: [true, 'Journal issue reference is required.'],
      index: true,
    },
    pageStart: {
      type: Number,
      min: 1,
    },
    pageEnd: {
      type: Number,
      min: 1,
    },
    viewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    downloadCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    publishedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

articleSchema.index({ journalIssue: 1, publishedAt: -1 });
articleSchema.index({ DOI: 1 }, { unique: true, sparse: true });
articleSchema.index({ manuscript: 1 }, { unique: true, sparse: true });
articleSchema.index({ keywords: 1 });
articleSchema.index({
  title: 'text',
  abstract: 'text',
  keywords: 'text',
  'authors.name': 'text',
});

export const Article = mongoose.model('Article', articleSchema);
