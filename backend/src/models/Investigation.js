
import mongoose from 'mongoose';

const investigationSchema = new mongoose.Schema({
  workspaceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workspace',
    required: true,
    index: true
  },

  logFileId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LogFile',
    required: true
  },

  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },

  summary: {
    type: String,
    maxlength: 5000
  },

  rootCause: {
    type: String,
    maxlength: 5000
  },

  severity: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
  },

  recommendations: [{
    type: String,
    maxlength: 1000
  }]
}, { timestamps: true });

investigationSchema.index({ workspaceId: 1, createdAt: -1 });

export default mongoose.model('Investigation', investigationSchema);
