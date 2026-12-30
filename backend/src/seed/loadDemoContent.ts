/* eslint-disable no-console */
/**
 * Loads demo-content.json (organisations, listings, events) into MongoDB.
 *
 * Copy this file and demo-content.json into backend/src/seed/, then from backend/:
 *   npx tsx src/seed/loadDemoContent.ts --owner=you@example.com               (preview, writes nothing)
 *   npx tsx src/seed/loadDemoContent.ts --owner=you@example.com --write       (save)
 * Add --india-only to skip records marked "market": "international".
 *
 * Safe to run again: records are matched by slug. It never deletes anything.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import mongoose, { type Model } from 'mongoose';
import { env } from '../config/env';
import {
  EventModel,
  OpportunityModel,
  OrganizationModel,
  UserModel,
  VerificationRequestModel,
} from '../models';

type SeedRecord = Record<string, unknown> & { slug: string; market?: string; orgSlug?: string };
type VerificationRecord = Record<string, unknown> & { orgSlug: string };

const args = process.argv.slice(2);
const ownerEmail = args.find((a) => a.startsWith('--owner='))?.slice('--owner='.length).toLowerCase();
const write = args.includes('--write');
const indiaOnly = args.includes('--india-only');

async function main(): Promise<void> {
  if (!ownerEmail) throw new Error('Pass --owner=<email of an existing user who will own the demo records>.');
  if (!env.MONGODB_URI) throw new Error('MONGODB_URI is not set.');

  const content = JSON.parse(
    readFileSync(path.join(__dirname, 'demo-content.json'), 'utf8')
  ) as Record<'organizations' | 'opportunities' | 'events', SeedRecord[]> & {
    verificationRequests: VerificationRecord[];
  };
  const wanted = (r: SeedRecord) => !indiaOnly || r.market !== 'international';
  const opportunities = content.opportunities.filter(wanted);
  const events = content.events.filter(wanted);
  const usedOrgs = new Set([...opportunities, ...events].map((r) => r.orgSlug));
  const organizations = content.organizations.filter((o) => usedOrgs.has(o.slug));

  await mongoose.connect(env.MONGODB_URI, {
    dbName: env.mongoDbName,
    serverSelectionTimeoutMS: 8000,
  });
  console.log(`Database "${mongoose.connection.name}" - ${write ? 'WRITING' : 'preview only, nothing is saved'}`);

  const owner = await UserModel.findOne({ email: ownerEmail });
  if (!owner) throw new Error(`No user with email ${ownerEmail}. Register that account first.`);

  const orgIds = new Map<string, mongoose.Types.ObjectId>();
  const pending: mongoose.Document[] = [];

  const prepare = async (model: Model<any>, slug: string, fields: Record<string, unknown>) => {
    const existing = await model.findOne({ slug });
    if (existing) {
      const isOurs =
        'isSampleSeed' in fields
          ? existing.isSampleSeed === true
          : String(existing.ownerUserId) === String(owner._id);
      if (!isOurs) throw new Error(`"${slug}" already exists and is not a demo record. Nothing was saved.`);
    }
    const doc = existing ?? new model();
    doc.set(fields);
    await doc.validate();
    pending.push(doc);
    console.log(`  ${existing ? 'update' : 'create'}  ${slug}`);
    return doc;
  };

  for (const org of organizations) {
    const doc = await prepare(OrganizationModel, org.slug, { ...org, ownerUserId: owner._id });
    orgIds.set(org.slug, doc._id);
  }

  const withOrg = ({ market: _market, orgSlug, ...fields }: SeedRecord) => {
    const organizationId = orgIds.get(String(orgSlug));
    if (!organizationId) throw new Error(`Unknown orgSlug "${orgSlug}" on "${fields.slug}".`);
    return { ...fields, organizationId };
  };

  // Reversed so that the first listing in the file is the newest and shows first on the site.
  for (const item of [...opportunities].reverse()) {
    await prepare(OpportunityModel, item.slug, { ...withOrg(item), ownerUserId: owner._id });
  }
  for (const item of events) {
    await prepare(EventModel, item.slug, { ...withOrg(item), organiserUserId: owner._id });
  }

  // One pending request per organisation. Added again on a re-run once the last one is decided.
  for (const { orgSlug, ...fields } of content.verificationRequests) {
    const targetId = orgIds.get(orgSlug);
    if (!targetId) continue;
    if (await VerificationRequestModel.exists({ targetId, status: 'pending' })) continue;
    const doc = new VerificationRequestModel({ ...fields, targetId, submittedByUserId: owner._id });
    await doc.validate();
    pending.push(doc);
    console.log(`  create  verification request for ${orgSlug}`);
  }

  // Everything has passed validation by this point, so a bad record cannot leave a half-loaded set.
  if (write) for (const doc of pending) await doc.save();

  const [otherListings, otherEvents] = await Promise.all([
    OpportunityModel.find({ slug: { $nin: opportunities.map((o) => o.slug) } }).select('slug title').lean(),
    EventModel.find({ slug: { $nin: events.map((e) => e.slug) } }).select('slug title').lean(),
  ]);
  console.log(
    `${write ? 'Saved' : 'Would save'} ${organizations.length} organisations, ${opportunities.length} listings, ${events.length} events.`
  );
  const others = [...otherListings, ...otherEvents] as unknown as Array<{ slug: string; title: string }>;
  if (others.length > 0) {
    console.log('Other listings and events already in this database (left alone, review for clean-up):');
    for (const o of others) console.log(`  ${o.slug}  |  ${o.title}`);
  }
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
