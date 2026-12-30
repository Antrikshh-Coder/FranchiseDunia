/**
 * Runs the real API against a real, throwaway MongoDB database.
 * Set TEST_MONGODB_URI to use another server. The database name must end in "_test".
 */
import http from 'node:http';
import mongoose from 'mongoose';

const DEFAULT_SERVER = 'mongodb://127.0.0.1:27017/franchisedunia_test';

export interface ApiReply {
  status: number;
  headers: Headers;
  // Replies differ per endpoint, and each test checks the fields it needs.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  body: any;
}

export interface TestUser {
  id: string;
  email: string;
  token: string;
}

export interface SentEmail {
  to: string;
  subject: string;
  paragraphs: string[];
  action?: { label: string; url: string };
}

export interface TestApp {
  request(
    method: string,
    path: string,
    body?: unknown,
    user?: TestUser | null,
    headers?: Record<string, string>
  ): Promise<ApiReply>;
  createUser(name: string, options?: { roles?: string[]; emailVerified?: boolean }): Promise<TestUser>;
  emails: SentEmail[];
  /** Emails go out in the background, so wait for the expected one. */
  waitForEmail(to: string, subject: RegExp): Promise<SentEmail>;
  close(): Promise<void>;
}

/** `suite` gives each test file its own database, so files can run at the same time. */
export async function startTestApp(
  suite: string,
  settings: Record<string, string> = {}
): Promise<TestApp> {
  // Settings are read when the app is imported, so set them first and import after.
  Object.assign(process.env, {
    NODE_ENV: 'test',
    EMAIL_MODE: 'console',
    AUTO_SEED_DEMO: 'false',
    JWT_SECRET: 'only-for-automated-tests',
    ...settings,
  });

  const uri = new URL(process.env.TEST_MONGODB_URI || DEFAULT_SERVER);
  uri.pathname = uri.pathname.replace(/_test$/, `_${suite}_test`);
  if (!/^\/\w+_test$/.test(uri.pathname)) {
    throw new Error('Tests stopped: the database name must end in "_test".');
  }
  await mongoose.connect(uri.toString(), { serverSelectionTimeoutMS: 4000 });
  if (!mongoose.connection.name.endsWith('_test')) {
    throw new Error('Tests stopped: connected to a database that is not for tests.');
  }
  await mongoose.connection.dropDatabase();

  const { createApp } = await import('../../app');
  const { setEmailTransportForTests } = await import('../../services/email.service');
  const { UserModel } = await import('../../models');
  const { hashPassword } = await import('../../utils/password');
  const { signAccessToken } = await import('../../utils/jwt');
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));

  const emails: SentEmail[] = [];
  setEmailTransportForTests(async (message) => {
    emails.push(message);
  });

  const server = http.createServer(createApp());
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Failed to bind test server port');
  const baseUrl = `http://127.0.0.1:${address.port}/api/v1`;
  const passwordHash = await hashPassword('Password123!');

  return {
    emails,
    async request(method, path, body, user, headers) {
      const res = await fetch(`${baseUrl}${path}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(user && { Authorization: `Bearer ${user.token}` }),
          ...headers,
        },
        body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
      });
      return { status: res.status, headers: res.headers, body: await res.json() };
    },
    async createUser(name, { roles = ['registered_user'], emailVerified = true } = {}) {
      const user = await UserModel.create({
        email: `${name}@example.com`,
        passwordHash,
        fullName: `Test ${name}`,
        roles,
        emailVerified,
        acceptedTermsAt: new Date(),
        acceptedTermsVersion: 'test',
        acceptedPrivacyVersion: 'test',
      });
      const id = user._id.toString();
      return { id, email: user.email, token: signAccessToken({ sub: id, email: user.email, roles: user.roles }) };
    },
    async waitForEmail(to, subject) {
      const deadline = Date.now() + 3000;
      while (Date.now() < deadline) {
        const found = emails.findIndex((mail) => mail.to === to && subject.test(mail.subject));
        if (found >= 0) return emails.splice(found, 1)[0];
        await new Promise((resolve) => setTimeout(resolve, 10));
      }
      throw new Error(`No email to ${to} matching ${subject}`);
    },
    async close() {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      });
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    },
  };
}

export const LISTING = {
  opportunityType: 'franchise',
  sector: 'Food & Beverage',
  title: 'Pune Filter Coffee Franchise',
  summary: 'A small coffee kiosk franchise for busy streets.',
  description: 'A complete description of the coffee kiosk franchise.',
  country: 'India',
  city: 'Pune',
  targetRegions: ['India', 'Nepal'],
  currency: 'INR',
  financialMinMinor: 280000000,
  financialMaxMinor: 450000000,
  confidentialMode: false,
  details: { royaltyBps: 500, contractYears: 5 },
  highlights: ['Low rent'],
};

export function daysFromNow(days: number, hours = 0): string {
  return new Date(Date.now() + (days * 24 + hours) * 3_600_000).toISOString();
}

export function eventInput(): Record<string, unknown> {
  return {
    title: 'Mumbai Franchise Meetup',
    category: 'Networking',
    summary: 'An evening for franchise owners.',
    description: 'Meet franchise owners and investors from Mumbai.',
    format: 'virtual',
    startAt: daysFromNow(10),
    endAt: daysFromNow(10, 3),
    timezone: 'Asia/Kolkata',
    country: 'Global',
    city: 'Virtual',
    capacity: 5,
    virtualJoinUrl: 'https://meet.example.com/abc',
  };
}
