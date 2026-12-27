import { z } from 'zod';
import Workspace from '../models/Workspace.js';
import User from '../models/User.js';
import { signToken } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../utils/AppError.js';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(120),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters')
    .regex(/[A-Za-z]/, 'Password must contain a letter')
    .regex(/[0-9]/, 'Password must contain a number'),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required').max(72),
});

export const profileSchema = z
  .object({
    name: z.string().trim().min(2).max(60).optional(),
    settings: z
      .object({
        anomalyThreshold: z.number().min(1).max(10).optional(),
        slowResponseMs: z.number().min(50).max(60000).optional(),
      })
      .optional(),
    currentPassword: z.string().max(72).optional(),
    newPassword: z
      .string()
      .min(8)
      .max(72)
      .regex(/[A-Za-z]/, 'Password must contain a letter')
      .regex(/[0-9]/, 'Password must contain a number')
      .optional(),
  })
  .refine((v) => !v.newPassword || v.currentPassword, {
    message: 'Current password is required to set a new password',
    path: ['currentPassword'],
  });

const authResponse = (user) => ({ success: true, token: signToken(user._id), user });


export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const exists = await User.exists({ email });
  if (exists) {
    throw new AppError('An account with this email already exists', 409);
  }

  // Create a workspace for the new user
  const workspace = await Workspace.create({
    name: `${name}'s Workspace`,
  });

  try {
    // Create user and link the workspace
    const user = await User.create({
      name,
      email,
      password,
      workspaceId: workspace._id,
      role: 'admin',
    });

    // Set workspace owner
    workspace.ownerId = user._id;
    await workspace.save();

    res.status(201).json(authResponse(user));
  } catch (error) {
    // Clean up workspace if user creation fails
    await Workspace.findByIdAndDelete(workspace._id);
    throw error;
  }
});


export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  // Same message for unknown email and wrong password to avoid account enumeration
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }
  res.json(authResponse(user));
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, settings, currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (name) user.name = name;
  if (settings) {
    if (settings.anomalyThreshold !== undefined) user.settings.anomalyThreshold = settings.anomalyThreshold;
    if (settings.slowResponseMs !== undefined) user.settings.slowResponseMs = settings.slowResponseMs;
  }
  if (newPassword) {
    if (!(await user.comparePassword(currentPassword))) {
      throw new AppError('Current password is incorrect', 400);
    }
    user.password = newPassword;
  }

  await user.save();
  res.json({ success: true, user });
});
