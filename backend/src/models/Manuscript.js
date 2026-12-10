import mongoose from 'mongoose';
import { MANUSCRIPT_STATUS } from '../constants/manuscriptStates.js';
import { EMAIL_REGEX, fileRefSchema, ORCID_REGEX } from './commonSchemas.js';

const manuscriptAuthorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Author name is required.'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Author email is required.'],
      lowercase: true,
      trim: true,
      match: [EMAIL_REGEX, 'Invalid author email address.'],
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

const assignedReviewerSchema = new mongoose.Schema(
  {
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    round: {
      type: Number,
      default: 1,
      min: 1,
    },
    status: {
      type: String,
      enum: ['invited', 'accepted', 'declined', 'completed', 'cancelled'],
      default: 'invited',
    },
    invitedAt: {
      type: Date,
      default: Date.now,
    },
    dueDate: {
      type: Date,
    },
    respondedAt: {
      type: Date,
    },
  },
  { _id: false }
);

const manuscriptSchema = new mongoose.Schema(
  {
    manuscriptId: {
      type: String,
      required: [true, 'Manuscript tracking ID is required.'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Manuscript title is required.'],
      trim: true,
      maxlength: [300, 'Title cannot exceed 300 characters.'],
    },
    abstract: {
      type: String,
      required: [true, 'Abstract is required.'],
      trim: true,
      maxlength: [5000, 'Abstract cannot exceed 5000 characters.'],
    },
    keywords: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0 && arr.length <= 12,
        message: 'Provide between 1 and 12 keywords.',
      },
    },
    category: {
      type: String,
      required: [true, 'Subject category is required.'],
      trim: true,
      maxlength: [120, 'Category cannot exceed 120 characters.'],
      index: true,
    },
    authors: {
      type: [manuscriptAuthorSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one author is required.',
      },
    },
    correspondingAuthor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Corresponding author reference is required.'],
      index: true,
    },
    files: {
      blindedManuscript: {
        type: fileRefSchema,
        required: [true, 'Blinded manuscript file reference is required.'],
      },
      titlePage: {
        type: fileRefSchema,
      },
      supplementary: {
        type: [fileRefSchema],
        default: [],
      },
      galleyProof: {
        type: fileRefSchema,
      },
    },
    status: {
      type: String,
      enum: {
        values: Object.values(MANUSCRIPT_STATUS),
        message: 'Invalid manuscript status: {VALUE}.',
      },
      default: MANUSCRIPT_STATUS.SUBMITTED,
      index: true,
    },
    currentRound: {
      type: Number,
      default: 1,
      min: 1,
    },
    assignedEditor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    assignedReviewers: {
      type: [assignedReviewerSchema],
      default: [],
    },
    decisionNotes: {
      type: String,
      trim: true,
      default: '',
    },
    submittedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

manuscriptSchema.index({ correspondingAuthor: 1, status: 1 });
manuscriptSchema.index({ assignedEditor: 1, status: 1 });
manuscriptSchema.index({ 'assignedReviewers.reviewer': 1, status: 1 });
manuscriptSchema.index({ status: 1, submittedAt: -1 });
manuscriptSchema.index({ keywords: 1 });
manuscriptSchema.index({ title: 'text', abstract: 'text', keywords: 'text' });

export const Manuscript = mongoose.model('Manuscript', manuscriptSchema);
