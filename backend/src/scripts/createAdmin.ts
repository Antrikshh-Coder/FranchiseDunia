/* eslint-disable no-console */
/**
 * Creates one admin account. From backend/:
 *   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='at least 14 characters' npx tsx src/scripts/createAdmin.ts
 * It uses the database in MONGODB_URI and never changes an account that already exists.
 */
import mongoose from 'mongoose';
import { z } from 'zod';
import { env } from '../config/env';
import { UserModel } from '../models';
import { hashPassword } from '../utils/password';

const inputSchema = z.object({
  ADMIN_EMAIL: z.string().trim().toLowerCase().email(),
  ADMIN_PASSWORD: z.string().min(14, 'must have at least 14 characters').max(128),
  ADMIN_NAME: z.string().trim().min(2).max(100).default('FranchiseDunia Admin'),
});

async function main(): Promise<void> {
  const input = inputSchema.safeParse(process.env);
  if (!input.success) {
    const problems = input.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
    throw new Error(`Nothing was created. ${problems.join('; ')}`);
  }
  if (!env.MONGODB_URI) throw new Error('MONGODB_URI is not set.');
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = input.data;

  await mongoose.connect(env.MONGODB_URI, {
    dbName: env.mongoDbName,
    serverSelectionTimeoutMS: 8000,
  });
  if (await UserModel.exists({ email: ADMIN_EMAIL })) {
    throw new Error(`An account with the email ${ADMIN_EMAIL} already exists. Nothing was changed.`);
  }

  const now = new Date();
  await UserModel.create({
    email: ADMIN_EMAIL,
    passwordHash: await hashPassword(ADMIN_PASSWORD),
    fullName: ADMIN_NAME,
    roles: ['registered_user', 'admin'],
    emailVerified: true,
    acceptedTermsAt: now,
    acceptedTermsVersion: '2026-12-01',
    acceptedPrivacyVersion: '2026-12-01',
    onboardingCompleted: true,
  });
  console.log(`Admin ${ADMIN_EMAIL} was created in the database "${mongoose.connection.name}".`);
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
