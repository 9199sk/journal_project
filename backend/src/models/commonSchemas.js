import mongoose from 'mongoose';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const ORCID_REGEX = /^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/;

export const fileRefSchema = new mongoose.Schema(
  {
    storageKey: {
      type: String,
      required: [true, 'Storage key is required.'],
      trim: true,
    },
    originalName: {
      type: String,
      trim: true,
      maxlength: 255,
    },
    mimeType: {
      type: String,
      trim: true,
      maxlength: 120,
    },
    sizeBytes: {
      type: Number,
      min: [0, 'File size cannot be negative.'],
    },
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);
