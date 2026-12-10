import mongoose from 'mongoose';
import { ALL_ROLES, ROLES } from '../constants/roles.js';
import { EMAIL_REGEX, ORCID_REGEX } from './commonSchemas.js';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required.'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters.'],
      maxlength: [120, 'Name cannot exceed 120 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required.'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [EMAIL_REGEX, 'Please provide a valid email address.'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required.'],
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: ALL_ROLES,
        message: 'Invalid user role: {VALUE}.',
      },
      default: ROLES.AUTHOR,
      index: true,
    },
    affiliation: {
      type: String,
      trim: true,
      maxlength: [200, 'Affiliation cannot exceed 200 characters.'],
      default: '',
    },
    profileImage: {
      type: String,
      trim: true,
      default: '',
    },
    expertise: {
      type: [String],
      default: [],
      set: (tags) =>
        Array.isArray(tags)
          ? [...new Set(tags.map((t) => String(t).trim()).filter(Boolean))]
          : [],
    },
    orcid: {
      type: String,
      trim: true,
      validate: {
        validator: (val) => !val || ORCID_REGEX.test(val),
        message: 'ORCID must match format 0000-0000-0000-0000.',
      },
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    emailVerificationTokenHash: {
      type: String,
      select: false,
      default: null,
    },
    emailVerificationExpiresAt: {
      type: Date,
      select: false,
      default: null,
    },
    passwordResetTokenHash: {
      type: String,
      select: false,
      default: null,
    },
    passwordResetExpiresAt: {
      type: Date,
      select: false,
      default: null,
    },
    tokenVersion: {
      type: Number,
      default: 0,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.passwordHash;
        delete ret.emailVerificationTokenHash;
        delete ret.emailVerificationExpiresAt;
        delete ret.passwordResetTokenHash;
        delete ret.passwordResetExpiresAt;
        delete ret.tokenVersion;
        return ret;
      },
    },
  }
);

userSchema.index({ role: 1, isActive: 1 });
userSchema.index({ expertise: 1 });
userSchema.index({ name: 'text', affiliation: 'text', expertise: 'text' });

export const User = mongoose.model('User', userSchema);
