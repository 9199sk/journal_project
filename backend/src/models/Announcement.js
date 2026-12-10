import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Announcement title is required.'],
      trim: true,
      maxlength: [250, 'Title cannot exceed 250 characters.'],
    },
    summary: {
      type: String,
      trim: true,
      maxlength: [500, 'Summary cannot exceed 500 characters.'],
      default: '',
    },
    content: {
      type: String,
      required: [true, 'Announcement content is required.'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['call_for_papers', 'news', 'notice', 'event'],
      default: 'news',
      index: true,
    },
    isPinned: {
      type: Boolean,
      default: false,
      index: true,
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
    publishedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

announcementSchema.index({ isPublished: 1, isPinned: -1, publishedAt: -1 });

export const Announcement = mongoose.model('Announcement', announcementSchema);
