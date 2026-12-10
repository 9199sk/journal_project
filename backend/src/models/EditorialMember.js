import mongoose from 'mongoose';
import { EMAIL_REGEX } from './commonSchemas.js';

export const BOARD_TYPES = Object.freeze([
  'editorial_board',
  'reviewers_board',
  'executive_team',
]);

const editorialMemberSchema = new mongoose.Schema(
  {
    boardType: {
      type: String,
      enum: {
        values: BOARD_TYPES,
        message: 'Invalid board type: {VALUE}.',
      },
      default: 'editorial_board',
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Member name is required.'],
      trim: true,
      maxlength: [150, 'Name cannot exceed 150 characters.'],
    },
    designation: {
      type: String,
      required: [true, 'Designation is required.'],
      trim: true,
      maxlength: [150, 'Designation cannot exceed 150 characters.'],
    },
    biography: {
      type: String,
      trim: true,
      maxlength: [3000, 'Biography cannot exceed 3000 characters.'],
      default: '',
    },
    affiliation: {
      type: String,
      required: [true, 'Affiliation is required.'],
      trim: true,
      maxlength: [250, 'Affiliation cannot exceed 250 characters.'],
    },
    image: {
      type: String,
      trim: true,
      default: '',
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      validate: {
        validator: (val) => !val || EMAIL_REGEX.test(val),
        message: 'Please provide a valid email address.',
      },
    },
    showEmail: {
      type: Boolean,
      default: false,
    },
    displayOrder: {
      type: Number,
      default: 0,
      min: [0, 'Display order cannot be negative.'],
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        if (!ret.showEmail) {
          delete ret.email;
        }
        return ret;
      },
    },
  }
);

editorialMemberSchema.index({ boardType: 1, isActive: 1, displayOrder: 1 });
editorialMemberSchema.index({ name: 'text', affiliation: 'text', designation: 'text' });

export const EditorialMember = mongoose.model('EditorialMember', editorialMemberSchema);
