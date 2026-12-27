/* eslint-disable no-console */
/**
 * Puts the presentation database back to its starting state. Run it before every rehearsal.
 * It only touches a local database called "franchisedunia_demo" and refuses any other.
 *
 * Copy into backend/src/seed/, then from backend/:
 *   export MONGODB_URI=mongodb://127.0.0.1:27017/franchisedunia_demo
 *   npx tsx src/seed/resetDemoDb.ts
 *   npx tsx src/seed/loadDemoContent.ts --owner=brand@demo.franchisedunia.local --write
 */
import mongoose from 'mongoose';
import { env } from '../config/env';
import { EventModel, OpportunityModel, OrganizationModel, VerificationRequestModel } from '../models';
import { seedDatabaseIfEmpty } from './seedDatabase';

const ALLOWED = /^mongodb:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/franchisedunia_demo$/;

async function main(): Promise<void> {
  if (!ALLOWED.test(env.MONGODB_URI)) {
    throw new Error('Stopped. MONGODB_URI must be mongodb://127.0.0.1:27017/franchisedunia_demo. Nothing was changed.');
  }
  await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
  await mongoose.connection.dropDatabase();

  // Creates the three demo accounts, then removes the old "(Sample)" records that come with them.
  await seedDatabaseIfEmpty();
  await OpportunityModel.deleteMany({ slug: /-sample$/ });
  await EventModel.deleteMany({ slug: /-sample$/ });
  await OrganizationModel.deleteMany({ slug: /-sample$/ });
  await VerificationRequestModel.deleteMany({});
  console.log('Demo database reset. Now run loadDemoContent.ts to add the listings and events.');
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
