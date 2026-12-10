import mongoose from 'mongoose';

const documentFileSchema = new mongoose.Schema(
  {
    filename: {
      type: String,
      required: [true, 'Stored filename is required.'],
      trim: true,
    },
    originalName: {
      type: String,
      required: [true, 'Original filename is required.'],
      trim: true,
      maxlength: 255,
    },
    mimeType: {
      type: String,
      required: true,
      enum: ['application/pdf'],
    },
    sizeBytes: {
      type: Number,
      required: true,
      min: 1,
    },
    storagePath: {
      type: String,
      required: true,
      select: false,
    },
  },
  { _id: false }
);

const documentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Document title is required.'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters.'],
      maxlength: [300, 'Title cannot exceed 300 characters.'],
    },
    abstract: {
      type: String,
      required: [true, 'Description or abstract is required.'],
      trim: true,
      minlength: [10, 'Abstract must be at least 10 characters.'],
      maxlength: [5000, 'Abstract cannot exceed 5000 characters.'],
    },
    authorName: {
      type: String,
      required: [true, 'Author name is required.'],
      trim: true,
      minlength: [2, 'Author name must be at least 2 characters.'],
      maxlength: [200, 'Author name cannot exceed 200 characters.'],
    },
    publicationYear: {
      type: Number,
      required: [true, 'Publication year is required.'],
      min: [1900, 'Publication year must be 1900 or later.'],
      max: [2100, 'Publication year cannot exceed 2100.'],
      index: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required.'],
      trim: true,
      maxlength: [120, 'Category cannot exceed 120 characters.'],
      index: true,
    },
    volume: {
      type: Number,
      min: [1, 'Volume must be at least 1.'],
      default: null,
    },
    issueNumber: {
      type: Number,
      min: [1, 'Issue number must be at least 1.'],
      default: null,
    },
    isCurrentIssue: {
      type: Boolean,
      default: false,
      index: true,
    },
    isPublished: {
      type: Boolean,
      default: false,
      index: true,
    },
    publishedAt: {
      type: Date,
      default: null,
      index: true,
    },
    downloadCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    file: {
      type: documentFileSchema,
      required: [true, 'PDF file metadata is required.'],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        if (ret.file) {
          delete ret.file.storagePath;
        }
        return ret;
      },
    },
  }
);

documentSchema.index({ isPublished: 1, publicationYear: -1, publishedAt: -1 });
documentSchema.index({ isPublished: 1, isCurrentIssue: 1, publishedAt: -1 });
documentSchema.index({ title: 'text', abstract: 'text', authorName: 'text', category: 'text' });

export const Document = mongoose.model('Document', documentSchema);
