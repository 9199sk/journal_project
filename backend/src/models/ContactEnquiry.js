import mongoose from 'mongoose';
import { EMAIL_REGEX } from './commonSchemas.js';

export const ENQUIRY_STATUS = Object.freeze(['new', 'in_progress', 'resolved']);

const contactEnquirySchema = new mongoose.Schema(
  {
    referenceCode: {
      type: String,
      required: [true, 'Reference code is required.'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Sender name is required.'],
      trim: true,
      maxlength: [150, 'Name cannot exceed 150 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Sender email is required.'],
      lowercase: true,
      trim: true,
      match: [EMAIL_REGEX, 'Please provide a valid email address.'],
    },
    subject: {
      type: String,
      required: [true, 'Subject is required.'],
      trim: true,
      maxlength: [250, 'Subject cannot exceed 250 characters.'],
    },
    category: {
      type: String,
      enum: ['general', 'submission', 'editorial', 'technical', 'permissions'],
      default: 'general',
    },
    message: {
      type: String,
      required: [true, 'Message is required.'],
      trim: true,
      maxlength: [5000, 'Message cannot exceed 5000 characters.'],
    },
    status: {
      type: String,
      enum: ENQUIRY_STATUS,
      default: 'new',
      index: true,
    },
    adminNotes: {
      type: String,
      trim: true,
      default: '',
    },
    handledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

contactEnquirySchema.index({ status: 1, createdAt: -1 });

export const ContactEnquiry = mongoose.model('ContactEnquiry', contactEnquirySchema);
