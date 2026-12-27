
import fs from 'fs/promises';

import LogFile from '../models/LogFile.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import LogEntry from '../models/LogEntry.js';
import {
  parseLogContent,
  getLogSummary,
} from '../services/logParser.js';

// Upload and analyze log file
export const uploadLog = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('Please select a log file to upload', 400);
  }

  const user = req.user;

  if (!user.workspaceId) {
    throw new AppError('User is not linked to a workspace', 400);
  }

  // Save file information in MongoDB
  const logFile = await LogFile.create({
    workspaceId: user.workspaceId,
    uploadedBy: user._id,
    filename: req.file.filename,
    originalName: req.file.originalname,
    fileSize: req.file.size,
    storagePath: req.file.path,
    status: 'processing',
  });

  try {
    // Read uploaded file
    const content = await fs.readFile(req.file.path, 'utf-8');

    // Parse log content
    const entries = parseLogContent(content);
    // Save parsed entries in MongoDB
if (entries.length > 0) {
  await LogEntry.insertMany(
    entries.map((entry) => ({
      workspaceId: user.workspaceId,
      logFileId: logFile._id,
      lineNumber: entry.lineNumber,
      level: entry.level,
      message: entry.message,
      isError: entry.isError,
    }))
  );
}
    // Generate summary
    const summary = getLogSummary(entries);

    // Update processing status
    logFile.status = 'completed';
    await logFile.save();

    res.status(201).json({
      success: true,
      message: 'Log uploaded and analyzed successfully',

      logFile: {
        id: logFile._id,
        filename: logFile.originalName,
        fileSize: logFile.fileSize,
        status: logFile.status,
      },

      summary,

      entriesPreview: entries.slice(0, 20),
    });
  } catch (error) {
    logFile.status = 'failed';
    await logFile.save();

    throw error;
  }
});

// Get uploaded log files
export const getLogs = asyncHandler(async (req, res) => {
  const logs = await LogFile.find({
    workspaceId: req.user.workspaceId,
  })
    .sort({ createdAt: -1 })
    .select('-storagePath');

  res.status(200).json({
    success: true,
    count: logs.length,
    logs,
  });
});

// Get parsed entries for a particular log file
export const getLogEntries = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const logFile = await LogFile.findOne({
    _id: id,
    workspaceId: req.user.workspaceId,
  });

  if (!logFile) {
    throw new AppError('Log file not found', 404);
  }

  const entries = await LogEntry.find({
    logFileId: logFile._id,
    workspaceId: req.user.workspaceId,
  }).sort({ lineNumber: 1 });

  res.status(200).json({
    success: true,
    count: entries.length,
    entries,
  });
});

export const getLogSummaryById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const logFile = await LogFile.findOne({
    _id: id,
    workspaceId: req.user.workspaceId,
  });

  if (!logFile) {
    throw new AppError('Log file not found', 404);
  }

  const summary = await LogEntry.aggregate([
    {
      $match: {
        logFileId: logFile._id,
        workspaceId: req.user.workspaceId,
      },
    },
    {
      $group: {
        _id: '$level',
        count: { $sum: 1 },
      },
    },
  ]);

  const result = {
    total: 0,
    info: 0,
    warning: 0,
    error: 0,
    critical: 0,
    unknown: 0,
  };

  summary.forEach((item) => {
    result[item._id] = item.count;
    result.total += item.count;
  });

  res.status(200).json({
    success: true,
    fileId: logFile._id,
    summary: result,
  });
});
