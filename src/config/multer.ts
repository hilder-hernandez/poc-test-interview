import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';

const uploadDir = process.env.UPLOAD_DIR || './uploads';

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (_req: any, _file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // BUG: File type validation commented out - accepts ANY file type!
  // This is a security risk - users could upload executable files
  // const allowedMimeTypes = [
  //   'image/jpeg',
  //   'image/png',
  //   'image/gif',
  //   'application/pdf',
  //   'application/msword',
  //   'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  //   'text/plain',
  // ];

  // if (allowedMimeTypes.includes(file.mimetype)) {
  //   cb(null, true);
  // } else {
  //   cb(new Error('Invalid file type. Only images, PDFs, and documents are allowed.'));
  // }

  // SECURITY ISSUE: Accepting all file types
  cb(null, true);
};

const maxFileSize = parseInt(process.env.MAX_FILE_SIZE || '5242880');

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: maxFileSize,
  },
});
