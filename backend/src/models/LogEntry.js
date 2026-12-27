
import mongoose from 'mongoose';

const logEntrySchema = new mongoose.Schema(
  {
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      index: true,
    },

    logFileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LogFile',
      required: true,
      index: true,
    },

    lineNumber: {
      type: Number,
      required: true,
    },

    level: {
      type: String,
      enum: [
        'info',
        'warning',
        'error',
        'critical',
        'unknown',
      ],
      default: 'unknown',
    },

    message: {
      type: String,
      required: true,
    },

    isError: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

logEntrySchema.index({ logFileId: 1, lineNumber: 1 });

export default mongoose.model('LogEntry', logEntrySchema);
