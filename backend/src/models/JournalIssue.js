import mongoose from 'mongoose';

export const ISSUE_STATUS = Object.freeze(['draft', 'published', 'archived']);

const journalIssueSchema = new mongoose.Schema(
  {
    volume: {
      type: Number,
      required: [true, 'Volume number is required.'],
      min: [1, 'Volume must be at least 1.'],
    },
    issueNumber: {
      type: Number,
      required: [true, 'Issue number is required.'],
      min: [1, 'Issue number must be at least 1.'],
    },
    publicationYear: {
      type: Number,
      required: [true, 'Publication year is required.'],
      min: [1900, 'Publication year must be 1900 or later.'],
      max: [2100, 'Publication year cannot exceed 2100.'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Issue title is required.'],
      trim: true,
      maxlength: [250, 'Title cannot exceed 250 characters.'],
    },
    coverImage: {
      type: String,
      trim: true,
      default: '',
    },
    publicationDate: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: {
        values: ISSUE_STATUS,
        message: 'Invalid issue status: {VALUE}.',
      },
      default: 'draft',
      index: true,
    },
    isCurrentIssue: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true }
);

journalIssueSchema.index({ volume: 1, issueNumber: 1, publicationYear: 1 }, { unique: true });
journalIssueSchema.index({ status: 1, publicationYear: -1, issueNumber: -1 });

export const JournalIssue = mongoose.model('JournalIssue', journalIssueSchema);
