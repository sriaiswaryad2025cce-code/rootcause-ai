import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Workspace from './src/models/Workspace.js';
import User from './src/models/User.js';

dotenv.config();

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const workspace = await Workspace.create({
      name: 'RootCause AI Demo',
      ownerId: new mongoose.Types.ObjectId()
    });

    console.log('Workspace created:', workspace._id);

    await mongoose.disconnect();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

seed();