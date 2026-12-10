import mongoose from 'mongoose';

const faqSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, 'FAQ question is required.'],
      trim: true,
      maxlength: [500, 'Question cannot exceed 500 characters.'],
    },
    answer: {
      type: String,
      required: [true, 'FAQ answer is required.'],
      trim: true,
      maxlength: [5000, 'Answer cannot exceed 5000 characters.'],
    },
    category: {
      type: String,
      trim: true,
      default: 'General',
      maxlength: [100, 'Category cannot exceed 100 characters.'],
      index: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
      min: 0,
      index: true,
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

faqSchema.index({ isPublished: 1, category: 1, displayOrder: 1 });

export const FAQ = mongoose.model('FAQ', faqSchema);
