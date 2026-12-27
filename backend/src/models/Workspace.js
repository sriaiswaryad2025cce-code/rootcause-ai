
import mongoose from 'mongoose';

const workspaceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  plan: {
    type: String,
    enum: ['free', 'pro'],
    default: 'free',
  },
}, { timestamps: true });

export default mongoose.model('Workspace', workspaceSchema);
