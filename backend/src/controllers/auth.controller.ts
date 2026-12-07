import type { Request, Response } from 'express';
import { z } from 'zod';
import { OrganizationModel, UserModel, type PersistedRole } from '../models';
import { AppError } from '../utils/AppError';
import { sendSuccess } from '../utils/apiResponse';
import { signAccessToken } from '../utils/jwt';
import { hashPassword, verifyPassword } from '../utils/password';

const SELF_SERVICE_ROLES = [
  'investor',
  'entrepreneur',
  'franchise_brand',
  'business_owner',
  'event_organiser',
] as const;

export const registerBodySchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(128),
  fullName: z.string().trim().min(2).max(100),
  country: z.string().trim().min(2).max(80).optional().default(''),
  headline: z.string().trim().max(160).optional().default(''),
  businessRoles: z.array(z.enum(SELF_SERVICE_ROLES)).optional().default(['investor']),
  acceptedTerms: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the Terms of Service.' }),
  }),
  termsVersion: z.string().trim().min(1).default('2026-12-01'),
  privacyVersion: z.string().trim().min(1).default('2026-12-01'),
});

export const loginBodySchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  headline: z.string().trim().max(160).optional(),
  country: z.string().trim().max(80).optional(),
  bio: z.string().trim().max(2000).optional(),
  businessRoles: z.array(z.enum(SELF_SERVICE_ROLES)).optional(),
});

function setAuthCookie(res: Response, token: string): void {
  res.cookie('fd_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export async function handleRegister(req: Request, res: Response): Promise<void> {
  const { email, password, fullName, country, headline, businessRoles, termsVersion, privacyVersion } =
    req.body as z.infer<typeof registerBodySchema>;

  const normalizedEmail = email.toLowerCase();
  const existing = await UserModel.findOne({ email: normalizedEmail });
  if (existing) {
    throw new AppError(409, 'EMAIL_EXISTS', 'An account with this email already exists.');
  }

  const roles: PersistedRole[] = Array.from(new Set(['registered_user', ...businessRoles]));
  const passwordHash = await hashPassword(password);
  const now = new Date();

  const user = await UserModel.create({
    email: normalizedEmail,
    passwordHash,
    fullName,
    country,
    headline,
    roles,
    emailVerified: true,
    acceptedTermsAt: now,
    acceptedTermsVersion: termsVersion,
    acceptedPrivacyVersion: privacyVersion,
    onboardingCompleted: true,
  });

  // Auto-create a baseline organization if user registered as a brand/owner/organiser
  if (
    roles.some((r) => ['franchise_brand', 'business_owner', 'event_organiser'].includes(r))
  ) {
    const slugBase = fullName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'org';
    await OrganizationModel.create({
      ownerUserId: user._id,
      name: `${fullName} Ventures`,
      slug: `${slugBase}-${user._id.toString().slice(-6)}`,
      entityType: roles.includes('franchise_brand')
        ? 'franchise_brand'
        : roles.includes('event_organiser')
          ? 'event_organiser'
          : 'company',
      headquartersCountry: country || 'Global',
      verificationStatus: 'unverified',
    });
  }

  const accessToken = signAccessToken({
    sub: user._id.toString(),
    email: user.email,
    roles: user.roles,
  });

  setAuthCookie(res, accessToken);

  sendSuccess(
    res,
    {
      accessToken,
      user: {
        id: user._id.toString(),
        email: user.email,
        fullName: user.fullName,
        headline: user.headline,
        country: user.country,
        roles: user.roles,
        emailVerified: user.emailVerified,
        acceptedTermsAt: user.acceptedTermsAt,
        acceptedTermsVersion: user.acceptedTermsVersion,
      },
    },
    201
  );
}

export async function handleLogin(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body as z.infer<typeof loginBodySchema>;
  const user = await UserModel.findOne({ email: email.toLowerCase() }).select('+passwordHash');

  if (!user) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  }

  if (user.accountStatus === 'suspended') {
    throw new AppError(403, 'ACCOUNT_SUSPENDED', 'Account is currently suspended.');
  }

  const accessToken = signAccessToken({
    sub: user._id.toString(),
    email: user.email,
    roles: user.roles,
  });

  setAuthCookie(res, accessToken);

  sendSuccess(res, {
    accessToken,
    user: {
      id: user._id.toString(),
      email: user.email,
      fullName: user.fullName,
      headline: user.headline,
      country: user.country,
      roles: user.roles,
      emailVerified: user.emailVerified,
    },
  });
}

export function handleLogout(_req: Request, res: Response): void {
  res.clearCookie('fd_token', { path: '/' });
  sendSuccess(res, { loggedOut: true });
}

export async function handleGetMe(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }
  const user = await UserModel.findById(req.authUser.id);
  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'User not found.');
  }
  const organizations = await OrganizationModel.find({ ownerUserId: user._id }).sort({ createdAt: -1 });

  sendSuccess(res, {
    user: {
      id: user._id.toString(),
      email: user.email,
      fullName: user.fullName,
      headline: user.headline,
      country: user.country,
      bio: user.bio,
      roles: user.roles,
      emailVerified: user.emailVerified,
      activePlanCode: user.activePlanCode,
    },
    organizations,
  });
}

export async function handleUpdateProfile(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }
  const body = req.body as z.infer<typeof updateProfileSchema>;
  const user = await UserModel.findById(req.authUser.id);
  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'User not found.');
  }

  if (body.fullName !== undefined) user.fullName = body.fullName;
  if (body.headline !== undefined) user.headline = body.headline;
  if (body.country !== undefined) user.country = body.country;
  if (body.bio !== undefined) user.bio = body.bio;
  if (body.businessRoles) {
    const keepAdmin = user.roles.includes('admin') ? (['admin'] as PersistedRole[]) : [];
    user.roles = Array.from(new Set(['registered_user', ...keepAdmin, ...body.businessRoles]));
  }

  await user.save();

  sendSuccess(res, {
    user: {
      id: user._id.toString(),
      email: user.email,
      fullName: user.fullName,
      headline: user.headline,
      country: user.country,
      bio: user.bio,
      roles: user.roles,
    },
  });
}
