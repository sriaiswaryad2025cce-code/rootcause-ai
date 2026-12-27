
import mongoose from 'mongoose';

const logFileSchema = new mongoose.Schema({
  workspaceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workspace',
    required: true,
    index: true
  },

  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  filename: {
    type: String,
    required: true,
    maxlength: 255
  },

  originalName: {
    type: String,
    required: true,
    maxlength: 255
  },

  fileSize: {
    type: Number,
    required: true,
    max: 5242880
  },

  storagePath: {
    type: String,
    required: true
  },

  status: {
    type: String,
    enum: ['uploaded', 'processing', 'completed', 'failed'],
    default: 'uploaded'
  }
}, { timestamps: true });

logFileSchema.index({ workspaceId: 1, createdAt: -1 });

export default mongoose.model('LogFile', logFileSchema);
