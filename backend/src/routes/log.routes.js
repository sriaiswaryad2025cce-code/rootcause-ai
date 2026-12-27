
import { Router } from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { protect } from '../middleware/auth.js';
import { AppError } from '../utils/AppError.js';
import {
  uploadLog,
  getLogs,
  getLogEntries,
  getLogSummaryById,
} from '../controllers/log.controller.js';
const router = Router();

const uploadDir = path.resolve('uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname).toLowerCase()}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.log', '.txt'];
  const extension = path.extname(file.originalname).toLowerCase();

  if (!allowedExtensions.includes(extension)) {
    return cb(new AppError('Only .log and .txt files are allowed', 400));
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
});

router.post('/upload', protect, upload.single('file'), uploadLog);
router.get('/', protect, getLogs);
router.get('/:id/entries', protect, getLogEntries);
router.get('/:id/summary', protect, getLogSummaryById);
export default router;
