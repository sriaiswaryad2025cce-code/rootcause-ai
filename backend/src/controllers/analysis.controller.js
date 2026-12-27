import LogFile from '../models/LogFile.js';
import LogEntry from '../models/LogEntry.js';
import Investigation from '../models/Investigation.js';

import { analyzeLogs } from '../services/aiService.js';
import { AppError, asyncHandler } from '../utils/AppError.js';

export const analyzeLogFile = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const user = req.user;

  // Find the uploaded log file in the user's workspace
  const logFile = await LogFile.findOne({
    _id: id,
    workspaceId: user.workspaceId,
  });

  if (!logFile) {
    throw new AppError('Log file not found', 404);
  }

  // Retrieve parsed log entries
  const entries = await LogEntry.find({
    logFileId: logFile._id,
    workspaceId: user.workspaceId,
  })
    .sort({ lineNumber: 1 })
    .limit(100);

  if (entries.length === 0) {
    throw new AppError('No parsed log entries found', 400);
  }

  // Create investigation record
  const investigation = await Investigation.create({
    workspaceId: user.workspaceId,
    logFileId: logFile._id,
    userId: user._id,
    status: 'processing',
  });

  try {
    // Send logs to Groq AI
    const aiResult = await analyzeLogs(entries);

    const allowedSeverities = [
      'LOW',
      'MEDIUM',
      'HIGH',
      'CRITICAL',
    ];

    const severity = String(aiResult.severity || 'MEDIUM').toUpperCase();

    // Save AI analysis
    investigation.summary = aiResult.summary || 'No summary available';
    investigation.rootCause = aiResult.rootCause || 'Root cause uncertain';
    investigation.severity = allowedSeverities.includes(severity)
      ? severity
      : 'MEDIUM';

    investigation.recommendations = Array.isArray(aiResult.recommendations)
      ? aiResult.recommendations.slice(0, 10).map((item) => String(item).slice(0, 1000))
      : [];

    investigation.status = 'completed';

    await investigation.save();

    res.status(200).json({
      success: true,
      message: 'Log analysis completed successfully',
      investigation,
      relatedErrors: Array.isArray(aiResult.relatedErrors)
        ? aiResult.relatedErrors
        : [],
      confidence: aiResult.confidence ?? 0,
    });
  } catch (error) {
    investigation.status = 'failed';
    await investigation.save();
    throw error;
  }
});
export const getInvestigations = asyncHandler(async (req, res) => {
  const investigations = await Investigation.find({
    workspaceId: req.user.workspaceId,
    userId: req.user._id,
  })
    .populate('logFileId', 'originalName filename')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: investigations.length,
    investigations,
  });
});
export const getInvestigationById = asyncHandler(async (req, res) => {
  const investigation = await Investigation.findOne({
    _id: req.params.id,
    workspaceId: req.user.workspaceId,
    userId: req.user._id,
  }).populate('logFileId', 'originalName filename');

  if (!investigation) {
    throw new AppError('Investigation not found', 404);
  }

  res.status(200).json({
    success: true,
    investigation,
  });
});