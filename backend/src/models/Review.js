import mongoose from 'mongoose';

export const REVIEW_RECOMMENDATIONS = Object.freeze([
  'accept',
  'minor_revision',
  'major_revision',
  'reject',
]);

const reviewSchema = new mongoose.Schema(
  {
    manuscript: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Manuscript',
      required: [true, 'Manuscript reference is required.'],
      index: true,
    },
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Reviewer reference is required.'],
      index: true,
    },
    round: {
      type: Number,
      default: 1,
      min: [1, 'Review round must be at least 1.'],
    },
    recommendation: {
      type: String,
      required: [true, 'Review recommendation is required.'],
      enum: {
        values: REVIEW_RECOMMENDATIONS,
        message: 'Invalid recommendation: {VALUE}.',
      },
      index: true,
    },
    commentsToAuthor: {
      type: String,
      required: [true, 'Comments to author are required.'],
      trim: true,
      maxlength: [10000, 'Comments to author cannot exceed 10000 characters.'],
    },
    confidentialComments: {
      type: String,
      trim: true,
      maxlength: [10000, 'Confidential comments cannot exceed 10000 characters.'],
      default: '',
    },
    scores: {
      originality: { type: Number, min: 1, max: 5 },
      methodology: { type: Number, min: 1, max: 5 },
      clarity: { type: Number, min: 1, max: 5 },
      significance: { type: Number, min: 1, max: 5 },
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

reviewSchema.index({ manuscript: 1, reviewer: 1, round: 1 }, { unique: true });
reviewSchema.index({ reviewer: 1, submittedAt: -1 });

export const Review = mongoose.model('Review', reviewSchema);
