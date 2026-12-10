import multer from 'multer';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { AppError } from '../utils/AppError.js';

const MAX_PDF_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

const memoryStorage = multer.memoryStorage();

const pdfFileFilter = (_req, file, cb) => {
  const isPdfMime = file.mimetype === 'application/pdf';
  const hasPdfExt = /\.pdf$/i.test(file.originalname || '');

  if (!isPdfMime || !hasPdfExt) {
    cb(new AppError('Only PDF (.pdf) files are allowed.', HTTP_STATUS.BAD_REQUEST));
    return;
  }

  cb(null, true);
};

const uploader = multer({
  storage: memoryStorage,
  limits: {
    fileSize: MAX_PDF_SIZE_BYTES,
    files: 1,
  },
  fileFilter: pdfFileFilter,
});

export const uploadSinglePdf = (fieldName = 'pdf') => (req, res, next) => {
  uploader.single(fieldName)(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(new AppError('PDF file size must not exceed 20 MB.', HTTP_STATUS.BAD_REQUEST));
      }
      return next(new AppError(`File upload error: ${err.message}`, HTTP_STATUS.BAD_REQUEST));
    }
    if (err) {
      return next(err);
    }
    if (!req.file) {
      return next(new AppError('A PDF document file is required.', HTTP_STATUS.BAD_REQUEST));
    }

    // Magic-byte verification: valid PDFs begin with "%PDF-"
    const header = req.file.buffer.subarray(0, 5).toString('ascii');
    if (header !== '%PDF-') {
      return next(
        new AppError('Uploaded file failed PDF signature verification.', HTTP_STATUS.BAD_REQUEST)
      );
    }

    return next();
  });
};
