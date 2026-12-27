
import mongoose from 'mongoose';

const workspaceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },

  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  plan: {
    type: String,
    enum: ['free', 'pro'],
    default: 'free'
  }
}, { timestamps: true });

export default mongoose.model('Workspace', workspaceSchema);
