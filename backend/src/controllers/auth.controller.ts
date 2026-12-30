import type { Request, Response } from 'express';
import { env } from '../config/env';
import { logger } from '../config/logger';
import { extractBearerOrCookieToken } from '../middleware/auth';
import { sendEmail } from '../services/email.service';
import { endSession } from '../services/session.service';
import { z } from 'zod';
import { OrganizationModel, UserModel, type PersistedRole } from '../models';
import { runInBackground } from '../utils/background';
import { AppError } from '../utils/AppError';
import { sendSuccess } from '../utils/apiResponse';
import { isBlockedDemoAccount } from '../utils/demoAccounts';
import { signAccessToken } from '../utils/jwt';
import { createOneTimeToken, hashOneTimeToken } from '../utils/oneTimeToken';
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
  country: z.string().trim().max(80).optional().default(''),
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

export const oneTimeTokenSchema = z.object({
  // Any text is accepted here, so that a damaged link gets the same clear answer as an old one.
  token: z.string().trim().max(500).catch(''),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email().max(160),
});

export const resetPasswordSchema = oneTimeTokenSchema.extend({
  password: z.string().min(8).max(128),
});

const HOUR_MS = 60 * 60 * 1000;
const VERIFY_LINK_LIFETIME_MS = 24 * HOUR_MS;
const RESET_LINK_LIFETIME_MS = HOUR_MS;
const EMAIL_COOLDOWN_MS = 60 * 1000;

function invalidTokenError(): AppError {
  return new AppError(
    400,
    'INVALID_OR_EXPIRED_TOKEN',
    'This link is invalid, was already used, or has expired. Please request a new one.'
  );
}

function sendVerificationEmail(to: string, token: string): void {
  sendEmail({
    to,
    subject: 'Verify your email address',
    paragraphs: [
      'Welcome to FranchiseDunia. Please confirm that this is your email address.',
      'The link works once and expires in 24 hours. If you did not create an account, ignore this email.',
    ],
    action: { label: 'Verify my email', url: `${env.webAppUrl}/verify-email?token=${token}` },
  });
}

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
  const needsVerification = env.emailMode !== 'off';
  const verification = createOneTimeToken();

  const user = await UserModel.create({
    email: normalizedEmail,
    passwordHash,
    fullName,
    country,
    headline,
    roles,
    emailVerified: !needsVerification,
    ...(needsVerification && {
      emailVerificationTokenHash: verification.tokenHash,
      emailVerificationExpiresAt: new Date(now.getTime() + VERIFY_LINK_LIFETIME_MS),
      emailVerificationSentAt: now,
    }),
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

  if (needsVerification) sendVerificationEmail(user.email, verification.token);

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

  if (!user || user.accountStatus === 'deleted' || isBlockedDemoAccount(user.email)) {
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

export async function handleLogout(req: Request, res: Response): Promise<void> {
  // Cleared first, so this browser is logged out even if the database cannot be reached.
  res.clearCookie('fd_token', { path: '/' });
  const token = extractBearerOrCookieToken(req);
  if (token) await endSession(token);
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

export async function handleVerifyEmail(req: Request, res: Response): Promise<void> {
  const { token } = req.body as z.infer<typeof oneTimeTokenSchema>;
  // Finding and clearing the token in one step means it can only be used once.
  const user = await UserModel.findOneAndUpdate(
    {
      emailVerificationTokenHash: hashOneTimeToken(token),
      emailVerificationExpiresAt: { $gt: new Date() },
      accountStatus: 'active',
    },
    {
      $set: { emailVerified: true },
      $unset: { emailVerificationTokenHash: 1, emailVerificationExpiresAt: 1 },
    }
  );
  if (!user) throw invalidTokenError();

  sendSuccess(res, { verified: true });
}

export async function handleResendVerification(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }
  if (req.authUser.emailVerified) {
    throw new AppError(409, 'ALREADY_VERIFIED', 'Your email address is already verified.');
  }
  requireEmailService();

  const now = new Date();
  const { token, tokenHash } = createOneTimeToken();
  const user = await UserModel.findOneAndUpdate(
    {
      _id: req.authUser.id,
      emailVerificationSentAt: { $not: { $gt: new Date(now.getTime() - EMAIL_COOLDOWN_MS) } },
    },
    {
      $set: {
        emailVerificationTokenHash: tokenHash,
        emailVerificationExpiresAt: new Date(now.getTime() + VERIFY_LINK_LIFETIME_MS),
        emailVerificationSentAt: now,
      },
    }
  );
  if (!user) {
    throw new AppError(429, 'RATE_LIMITED', 'We just sent you an email. Please wait a minute before asking again.');
  }

  sendVerificationEmail(user.email, token);
  sendSuccess(res, { sent: true });
}

export function handleForgotPassword(req: Request, res: Response): void {
  requireEmailService();
  const { email } = req.body as z.infer<typeof forgotPasswordSchema>;

  // The reply does not wait, so neither its text nor its timing shows whether the account exists.
  runInBackground(
    startPasswordReset(email.toLowerCase()).catch((err: unknown) => {
      logger.error(
        { reason: err instanceof Error ? err.message : 'unknown' },
        'Could not start a password reset'
      );
    })
  );
  sendSuccess(res, { sent: true });
}

async function startPasswordReset(email: string): Promise<void> {
  const now = new Date();
  const { token, tokenHash } = createOneTimeToken();
  const user = await UserModel.findOneAndUpdate(
    {
      email,
      accountStatus: 'active',
      passwordResetSentAt: { $not: { $gt: new Date(now.getTime() - EMAIL_COOLDOWN_MS) } },
    },
    {
      $set: {
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: new Date(now.getTime() + RESET_LINK_LIFETIME_MS),
        passwordResetSentAt: now,
      },
    }
  );
  if (!user || isBlockedDemoAccount(email)) return;

  sendEmail({
    to: user.email,
    subject: 'Reset your password',
    paragraphs: [
      'We received a request to reset the password of your FranchiseDunia account.',
      'The link works once and expires in 1 hour. If you did not ask for this, ignore this email and your password stays the same.',
    ],
    action: {
      label: 'Choose a new password',
      url: `${env.webAppUrl}/reset-password?token=${token}`,
    },
  });
}

export async function handleResetPassword(req: Request, res: Response): Promise<void> {
  const { token, password } = req.body as z.infer<typeof resetPasswordSchema>;
  const passwordHash = await hashPassword(password);

  const user = await UserModel.findOneAndUpdate(
    {
      passwordResetTokenHash: hashOneTimeToken(token),
      passwordResetExpiresAt: { $gt: new Date() },
      accountStatus: 'active',
    },
    {
      // The link arrived by email, so using it also proves that the address is theirs.
      $set: { passwordHash, passwordChangedAt: new Date(), emailVerified: true },
      $unset: {
        passwordResetTokenHash: 1,
        passwordResetExpiresAt: 1,
        emailVerificationTokenHash: 1,
        emailVerificationExpiresAt: 1,
      },
    }
  );
  if (!user) throw invalidTokenError();

  res.clearCookie('fd_token', { path: '/' });
  sendSuccess(res, { reset: true });
}

function requireEmailService(): void {
  if (env.emailMode === 'off') {
    throw new AppError(
      503,
      'EMAIL_DISABLED',
      'Emails are switched off right now. Please use the contact form instead.'
    );
  }
}
