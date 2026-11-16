import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';
import { User } from '../models/User.js';
import { getDBStatus } from '../config/db.js';
import { memoryStore } from '../utils/mockStore.js';
import { registerSchema, loginSchema } from '../validators/authValidator.js';

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const validated = registerSchema.parse(req.body);

    if (getDBStatus()) {
      const existingUser = await User.findOne({ email: validated.email });
      if (existingUser) {
        res.status(400).json({ success: false, message: 'An account with this email already exists.' });
        return;
      }
      const passwordHash = await bcrypt.hash(validated.password, 10);
      const newUser = await User.create({
        name: validated.name,
        email: validated.email,
        passwordHash,
        phone: validated.phone,
        roles: validated.roles,
        profile: validated.profile || {},
      });

      const token = jwt.sign(
        { userId: newUser._id.toString(), email: newUser.email, roles: newUser.roles, name: newUser.name },
        ENV.JWT_SECRET as string,
        { expiresIn: (ENV.JWT_EXPIRES_IN as any) || '7d' }
      );

      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      res.status(201).json({
        success: true,
        message: 'Account created successfully',
        token,
        user: {
          id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          roles: newUser.roles,
          phone: newUser.phone,
          profile: newUser.profile,
        },
      });
      return;
    }

    // Memory Store Fallback
    const existing = memoryStore.users.find((u) => u.email.toLowerCase() === validated.email.toLowerCase());
    if (existing) {
      res.status(400).json({ success: false, message: 'An account with this email already exists.' });
      return;
    }

    const passwordHash = await bcrypt.hash(validated.password, 10);
    const mockId = `usr_${Date.now()}`;
    const newUser = {
      _id: mockId,
      name: validated.name,
      email: validated.email,
      passwordHash,
      phone: validated.phone,
      roles: validated.roles,
      isEmailVerified: true,
      status: 'active' as const,
      verificationStatus: 'unverified' as const,
      profile: validated.profile || {},
      createdAt: new Date().toISOString(),
    };
    memoryStore.users.push(newUser);

    const token = jwt.sign(
      { userId: newUser._id, email: newUser.email, roles: newUser.roles, name: newUser.name },
      ENV.JWT_SECRET as string,
      { expiresIn: (ENV.JWT_EXPIRES_IN as any) || '7d' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        roles: newUser.roles,
        phone: newUser.phone,
        profile: newUser.profile,
      },
    });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message || 'Registration failed' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const validated = loginSchema.parse(req.body);

    if (getDBStatus()) {
      const user = await User.findOne({ email: validated.email.toLowerCase() });
      if (!user) {
        res.status(401).json({ success: false, message: 'Invalid email or password' });
        return;
      }
      const isMatch = await bcrypt.compare(validated.password, user.passwordHash);
      if (!isMatch) {
        res.status(401).json({ success: false, message: 'Invalid email or password' });
        return;
      }
      if (user.status === 'suspended') {
        res.status(403).json({ success: false, message: 'Account is suspended. Please contact FranchiseDunia support.' });
        return;
      }

      const token = jwt.sign(
        { userId: user._id.toString(), email: user.email, roles: user.roles, name: user.name },
        ENV.JWT_SECRET as string,
        { expiresIn: (ENV.JWT_EXPIRES_IN as any) || '7d' }
      );

      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      res.json({
        success: true,
        message: 'Login successful',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          roles: user.roles,
          phone: user.phone,
          profile: user.profile,
          verificationStatus: user.verificationStatus,
        },
      });
      return;
    }

    // Memory Store Fallback
    const user = memoryStore.users.find((u) => u.email.toLowerCase() === validated.email.toLowerCase());
    if (!user) {
      res.status(401).json({ success: false, message: 'Invalid email or password' });
      return;
    }

    const isMatch = await bcrypt.compare(validated.password, user.passwordHash);
    if (!isMatch) {
      res.status(401).json({ success: false, message: 'Invalid email or password' });
      return;
    }

    if (user.status === 'suspended') {
      res.status(403).json({ success: false, message: 'Account is suspended. Please contact support.' });
      return;
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email, roles: user.roles, name: user.name },
      ENV.JWT_SECRET as string,
      { expiresIn: (ENV.JWT_EXPIRES_IN as any) || '7d' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        roles: user.roles,
        phone: user.phone,
        profile: user.profile,
        verificationStatus: user.verificationStatus,
      },
    });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message || 'Login failed' });
  }
};

export const logout = async (_req: Request, res: Response): Promise<void> => {
  res.clearCookie('token');
  res.json({ success: true, message: 'Logged out successfully' });
};

export const getMe = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Unauthorized' });
    return;
  }

  if (getDBStatus()) {
    const user = await User.findById(req.user.userId).select('-passwordHash');
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }
    res.json({ success: true, user });
    return;
  }

  const user = memoryStore.users.find((u) => u._id === req.user?.userId);
  if (!user) {
    res.status(404).json({ success: false, message: 'User not found' });
    return;
  }
  const { passwordHash: _, ...safeUser } = user;
  res.json({ success: true, user: safeUser });
};

export const updateProfile = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Unauthorized' });
    return;
  }

  const { name, phone, profile } = req.body;

  if (getDBStatus()) {
    const updated = await User.findByIdAndUpdate(
      req.user.userId,
      { $set: { ...(name && { name }), ...(phone && { phone }), ...(profile && { profile }) } },
      { new: true }
    ).select('-passwordHash');
    res.json({ success: true, message: 'Profile updated', user: updated });
    return;
  }

  const index = memoryStore.users.findIndex((u) => u._id === req.user?.userId);
  if (index !== -1) {
    if (name) memoryStore.users[index].name = name;
    if (phone) memoryStore.users[index].phone = phone;
    if (profile) memoryStore.users[index].profile = { ...memoryStore.users[index].profile, ...profile };
    const { passwordHash: _, ...safeUser } = memoryStore.users[index];
    res.json({ success: true, message: 'Profile updated', user: safeUser });
    return;
  }

  res.status(404).json({ success: false, message: 'User not found' });
};
