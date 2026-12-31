import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import mongoose from 'mongoose';
import { LISTING, startTestApp, type TestApp, type TestUser } from './helpers/testApp';

let app: TestApp;
let owner: TestUser;
let other: TestUser;
let admin: TestUser;

const missingLogoSettings = { CLOUDINARY_CLOUD_NAME: '', CLOUDINARY_API_KEY: '', CLOUDINARY_API_SECRET: '' };

before(async () => {
  app = await startTestApp('listings', missingLogoSettings);
  owner = await app.createUser('owner', { roles: ['registered_user', 'franchise_brand'] });
  other = await app.createUser('other');
  admin = await app.createUser('admin', { roles: ['registered_user', 'admin'] });
});
after(() => app?.close());

async function createListing(fields: Record<string, unknown> = {}, publish = true) {
  const res = await app.request('POST', '/opportunities', { ...LISTING, ...fields }, owner);
  assert.equal(res.status, 201, JSON.stringify(res.body));
  const listing = res.body.data.opportunity;
  if (publish) await decide(listing._id, { decision: 'approve' });
  return listing as { _id: string; slug: string; status: string };
}
async function decide(id: string, body: unknown, expected = 200) {
  const res = await app.request('POST', `/admin/opportunities/${id}/decision`, body, admin);
  assert.equal(res.status, expected, JSON.stringify(res.body));
  return res;
}
const setStatus = (id: string, status: string, user: TestUser | null = owner) =>
  app.request('PATCH', `/opportunities/${id}/status`, { status }, user);
const mine = async (id: string) =>
  (await app.request('GET', '/opportunities/mine', undefined, owner)).body.data.items.find(
    (item: { _id: string }) => item._id === id
  );
const isPublic = async (slug: string) => {
  const page = await app.request('GET', `/opportunities/${slug}`);
  const list = await app.request('GET', '/opportunities?limit=50');
  const inList = list.body.data.items.some((item: { slug: string }) => item.slug === slug);
  assert.equal(page.status === 200, inList, 'the list and the page must agree');
  return inList;
};

describe('Listing lifecycle', () => {
  it('stays hidden until an admin approves it', async () => {
    const listing = await createListing({}, false);
    assert.equal(listing.status, 'pending_review');
    assert.equal(await isPublic(listing.slug), false);

    const overview = await app.request('GET', '/admin/overview', undefined, admin);
    assert.equal(overview.body.data.pendingOpportunities, 1);

    const res = await decide(listing._id, { decision: 'approve' });
    assert.equal(res.body.data.opportunity.status, 'published');
    assert.ok(res.body.data.opportunity.publishedAt);
    assert.equal(await isPublic(listing.slug), true);
    await app.waitForEmail(owner.email, /listing is live/);
  });

  it('lets the owner pause, resume and archive', async () => {
    const { _id, slug } = await createListing();
    assert.equal((await setStatus(_id, 'paused')).status, 200);
    assert.equal(await isPublic(slug), false);
    const resumed = await setStatus(_id, 'published');
    assert.deepEqual(resumed.body.data.opportunity, { _id, slug, status: 'published' });
    assert.equal(await isPublic(slug), true);
    assert.equal((await setStatus(_id, 'archived')).status, 200);

    const back = await setStatus(_id, 'published');
    assert.equal(back.status, 409);
    assert.equal(back.body.error.code, 'INVALID_STATUS_CHANGE');
    const edit = await app.request('PATCH', `/opportunities/${_id}`, { city: 'Goa' }, owner);
    assert.equal(edit.status, 409);
    await decide(_id, { decision: 'approve' }, 409);
  });

  it('never lets an owner publish a listing that was not approved', async () => {
    const { _id } = await createListing({}, false);
    for (const status of ['published', 'paused']) assert.equal((await setStatus(_id, status)).status, 409);
    await decide(_id, { decision: 'reject', reason: 'The numbers do not add up.' });
    for (const status of ['published', 'paused']) assert.equal((await setStatus(_id, status)).status, 409);
  });

  it('answers 401, 403, 404 and 400 in the right cases', async () => {
    const { _id } = await createListing();
    const missing = new mongoose.Types.ObjectId().toString();
    assert.equal((await setStatus(_id, 'paused', null)).status, 401);
    assert.equal((await setStatus(_id, 'paused', other)).status, 403);
    assert.equal((await setStatus(missing, 'paused')).status, 404);
    assert.equal((await setStatus(_id, 'draft')).status, 400);
    const edit = (id: string, user: TestUser | null, body: unknown = { city: 'Goa' }) =>
      app.request('PATCH', `/opportunities/${id}`, body, user);
    assert.equal((await edit(_id, null)).status, 401);
    assert.equal((await edit(_id, other)).status, 403);
    assert.equal((await edit(missing, owner)).status, 404);
    const badId = await edit('not-an-id', owner);
    assert.equal(badId.status, 400);
    assert.equal(badId.body.error.code, 'INVALID_ID');
    assert.equal((await edit(_id, owner, {})).status, 400);
    assert.equal((await edit(_id, owner, { title: 'abc' })).status, 400);
  });

  it('edits only the fields that are sent and goes back to review', async () => {
    const { _id, slug } = await createListing({ confidentialMode: true });
    const res = await app.request(
      'PATCH',
      `/opportunities/${_id}`,
      {
        title: 'Pune Filter Coffee, second edition',
        details: { royaltyBps: 700 },
        status: 'published',
        slug: 'stolen',
        verificationStatus: 'verified',
        editorialFeatured: { isFeatured: true },
        ownerUserId: other.id,
        isSampleSeed: true,
      },
      owner
    );
    assert.equal(res.status, 200);
    const saved = await mine(_id);
    assert.equal(saved.title, 'Pune Filter Coffee, second edition');
    assert.deepEqual(saved.details, { royaltyBps: 700 });
    assert.deepEqual(
      {
        status: saved.status,
        slug: saved.slug,
        currency: saved.currency,
        min: saved.financialMinMinor,
        max: saved.financialMaxMinor,
        confidentialMode: saved.confidentialMode,
        targetRegions: saved.targetRegions,
        highlights: saved.highlights,
        verificationStatus: saved.verificationStatus,
        featured: saved.editorialFeatured.isFeatured,
        isSampleSeed: saved.isSampleSeed,
        ownerUserId: saved.ownerUserId,
      },
      {
        status: 'pending_review',
        slug,
        currency: 'INR',
        min: LISTING.financialMinMinor,
        max: LISTING.financialMaxMinor,
        confidentialMode: true,
        targetRegions: LISTING.targetRegions,
        highlights: LISTING.highlights,
        verificationStatus: 'unverified',
        featured: false,
        isSampleSeed: false,
        ownerUserId: owner.id,
      }
    );
    assert.equal(await isPublic(slug), false);
  });

  it('takes investment listings only from a country an admin has opened', async () => {
    const investment = {
      ...LISTING,
      opportunityType: 'investment',
      country: 'India',
      details: { regulatoryDisclosureAccepted: true },
    };
    const send = () => app.request('POST', '/opportunities', investment, owner);
    const setCountry = (body: unknown, code = 'IN', user = admin) =>
      app.request('PUT', `/admin/investment-jurisdictions/${code}`, body, user);
    const approval = { enabled: true, legalApprovalRef: 'REF-1', approvedByLegalCounsel: 'Test Counsel' };

    assert.equal((await send()).body.error.code, 'JURISDICTION_NOT_ENABLED');
    assert.equal((await setCountry(approval, 'IN', owner)).status, 403);
    assert.equal((await setCountry({ enabled: true })).status, 400);
    assert.equal((await setCountry(approval, 'XX')).status, 404);
    assert.equal((await setCountry(approval)).status, 200);
    const list = await app.request('GET', '/admin/investment-jurisdictions', undefined, admin);
    const open = list.body.data.jurisdictions.filter((c: { isPublishingEnabled: boolean }) => c.isPublishingEnabled);
    assert.deepEqual(open.map((c: { countryName: string }) => c.countryName), ['India']);

    const sent = await send();
    assert.equal(sent.status, 201);
    assert.equal((await setCountry({ enabled: false })).status, 200);
    const approve = await app.request(
      'POST',
      `/admin/opportunities/${sent.body.data.opportunity._id}/decision`,
      { decision: 'approve' },
      admin
    );
    assert.equal(approve.body.error.code, 'JURISDICTION_NOT_ENABLED');
    assert.equal((await send()).status, 403);
  });

  it('checks the amounts, organisation and investment rules on the merged listing', async () => {
    const { _id } = await createListing();
    const edit = (body: unknown) => app.request('PATCH', `/opportunities/${_id}`, body, owner);
    assert.equal((await edit({ financialMinMinor: LISTING.financialMaxMinor + 1 })).status, 400);
    assert.equal(
      (await edit({ organizationId: new mongoose.Types.ObjectId().toString() })).status,
      403
    );
    for (const country of ['India', '.*']) {
      const res = await edit({ opportunityType: 'investment', country });
      assert.equal(res.body.error.code, 'JURISDICTION_NOT_ENABLED');
    }
    assert.equal((await mine(_id)).status, 'published', 'a refused edit must change nothing');
  });
});

describe('Admin moderation', () => {
  it('needs a reason, shows it to the owner and logs each decision once', async () => {
    const { _id } = await createListing({}, false);
    for (const reason of [undefined, 'too short']) {
      const res = await decide(_id, { decision: 'request_changes', reason }, 400);
      assert.equal(res.body.error.code, 'REASON_REQUIRED');
    }
    const reason = 'Please add the yearly royalty.';
    await decide(_id, { decision: 'request_changes', reason });
    assert.equal((await mine(_id)).status, 'draft');
    assert.equal((await mine(_id)).moderationReason, reason);
    const email = await app.waitForEmail(owner.email, /needs changes/);
    assert.ok(email.paragraphs.join().includes(reason));

    const logs = await app.request('GET', '/admin/audit-logs', undefined, admin);
    const own = logs.body.data.items.filter((log: { targetId: string }) => log.targetId === _id);
    assert.equal(own.length, 1);
    assert.equal(own[0].action, 'LISTING_CHANGES_REQUESTED');
    assert.equal(own[0].reason, reason);

    await app.request('PATCH', `/opportunities/${_id}`, { city: 'Nashik' }, owner);
    assert.equal((await mine(_id)).moderationReason, null, 'hidden while waiting for review');
    const queue = await app.request('GET', '/admin/opportunities?status=pending_review', undefined, admin);
    const queued = queue.body.data.items.find((item: { _id: string }) => item._id === _id);
    assert.equal(queued.moderationReason, reason, 'the admin still sees the previous note');
    assert.equal(queued.ownerUserId.email, owner.email);
    assert.ok(queued.organizationId.name);
  });

  it('does not approve a paused listing and refuses non-admins and unknown statuses', async () => {
    const { _id } = await createListing();
    await setStatus(_id, 'paused');
    await decide(_id, { decision: 'approve' }, 409);
    await decide(new mongoose.Types.ObjectId().toString(), { decision: 'approve' }, 404);
    const asOwner = await app.request('POST', `/admin/opportunities/${_id}/decision`, { decision: 'approve' }, owner);
    assert.equal(asOwner.status, 403);
    assert.equal((await app.request('GET', '/admin/opportunities', undefined, owner)).status, 403);
    assert.equal((await app.request('GET', '/admin/opportunities?status=live', undefined, admin)).status, 400);
    assert.equal((await app.request('GET', '/admin/opportunities', undefined, admin)).status, 200);
  });
});

describe('Confidential and saved listings', () => {
  it('hides who is behind a confidential listing from everyone but the owner and admins', async () => {
    const { _id, slug } = await createListing({ confidentialMode: true, title: 'Confidential Bakery Sale' });
    await app.request('POST', '/saved', { targetType: 'opportunity', targetId: _id }, other);
    const publicReplies = [
      await app.request('GET', `/opportunities/${slug}`),
      await app.request('GET', `/opportunities/${slug}`, undefined, other),
      await app.request('GET', '/opportunities?q=Confidential%20Bakery'),
      await app.request('GET', `/opportunities/compare?ids=${_id}`),
      await app.request('GET', '/saved', undefined, other),
    ];
    for (const reply of publicReplies) {
      const data = reply.body.data;
      const listing = data.opportunity ?? data.items?.[0] ?? data.opportunities[0];
      assert.equal(listing.organizationId, null);
      assert.equal(listing.ownerUserId, null);
      assert.ok(!JSON.stringify(reply.body).includes('Test owner'));
    }
    for (const user of [owner, admin]) {
      const page = await app.request('GET', `/opportunities/${slug}`, undefined, user);
      assert.equal(page.body.data.opportunity.organizationId.name, 'Test owner Enterprises');
    }
  });

  it('saves published listings only and brings a resumed one back', async () => {
    const pending = await createListing({}, false);
    const save = (targetId: string) =>
      app.request('POST', '/saved', { targetType: 'opportunity', targetId }, admin);
    assert.equal((await save(pending._id)).status, 404);
    const { _id } = await createListing();
    assert.equal((await save(_id)).status, 201);
    const count = async () =>
      (await app.request('GET', '/saved', undefined, admin)).body.data.opportunities.length;
    assert.equal(await count(), 1);
    await setStatus(_id, 'paused');
    assert.equal(await count(), 0);
    await setStatus(_id, 'published');
    assert.equal(await count(), 1);
  });
});

describe('Logo upload without a Cloudinary account', () => {
  it('says it is off, and refuses to sign an upload', async () => {
    const status = await app.request('GET', '/organizations/logo-upload', undefined, owner);
    assert.deepEqual(status.body.data, { enabled: false });
    const upload = await app.request('POST', `/organizations/${owner.id}/logo-upload`, undefined, owner);
    assert.equal(upload.status, 503);
    assert.equal(upload.body.error.code, 'LOGO_UPLOAD_DISABLED');
  });
});

describe('Limits and verification badge', () => {
  it('refuses values that would break the pages', async () => {
    const details = { royaltyBps: 500, unitFormats: ['Kiosk', 'High street'] };
    const good = await app.request('POST', '/opportunities', { ...LISTING, details }, owner);
    assert.equal(good.status, 201);
    const bad = [
      { currency: '12$' },
      { financialMaxMinor: 1e300 },
      { highlights: Array(21).fill('x') },
      { details: { royaltyBps: { nested: true } } },
      { organizationId: '507f1f77bcf86cd799439011' },
    ];
    for (const fields of bad) {
      const res = await app.request('POST', '/opportunities', { ...LISTING, ...fields }, owner);
      assert.ok([400, 403].includes(res.status), JSON.stringify(fields));
    }
  });

  it('removes the badge from listings when a new check of the organisation fails', async () => {
    const seller = await app.createUser('badge-owner');
    const { _id, organizationId } = (await app.request('POST', '/opportunities', LISTING, seller)).body.data
      .opportunity;
    const review = async (decision: string) => {
      const sent = await app.request(
        'POST',
        '/verifications',
        {
          targetId: organizationId,
          legalEntityName: 'Test Company Ltd',
          registrationNumber: 'REG-123',
          jurisdictionCountry: 'India',
          officialWebsite: 'https://example.com',
        },
        seller
      );
      const id = sent.body.data.verificationRequest._id;
      await app.request('POST', `/admin/verifications/${id}/decision`, { decision, rejectionReason: 'Checked' }, admin);
      const list = await app.request('GET', '/opportunities/mine', undefined, seller);
      return list.body.data.items.find((item: { _id: string }) => item._id === _id).verificationStatus;
    };
    assert.equal(await review('verified'), 'verified');
    assert.equal(await review('rejected'), 'unverified');
  });

  it('gives each verification decision once, and a refused request changes nothing', async () => {
    const seller = await app.createUser('verify-once');
    const { organizationId } = (await app.request('POST', '/opportunities', LISTING, seller)).body.data
      .opportunity;
    const request = {
      targetId: organizationId,
      legalEntityName: 'Test Company Ltd',
      registrationNumber: 'REG-123',
      jurisdictionCountry: 'India',
      officialWebsite: 'https://example.com',
    };
    const send = () => app.request('POST', '/verifications', request, seller);
    const orgStatus = async () =>
      (await app.request('GET', '/auth/me', undefined, seller)).body.data.organizations[0].verificationStatus;
    const id = (await send()).body.data.verificationRequest._id;
    const decide = async (decision: string) =>
      (await app.request('POST', `/admin/verifications/${id}/decision`, { decision, rejectionReason: 'Checked' }, admin))
        .status;
    const logs = async () =>
      (await app.request('GET', '/admin/audit-logs', undefined, admin)).body.data.items.filter(
        (item: { targetId: string }) => item.targetId === organizationId
      ).length;

    assert.equal((await send()).status, 409);
    assert.equal(await decide('revoked'), 409);
    assert.equal(await decide('verified'), 200);
    assert.equal(await decide('verified'), 409);
    assert.equal(await decide('rejected'), 409);
    assert.equal(await logs(), 1);
    assert.equal(await orgStatus(), 'verified');
    assert.equal(await decide('revoked'), 200);
    assert.equal(await orgStatus(), 'revoked');
  });
});

describe('Sorting and reports', () => {
  it('sorts by amount when a currency is given', async () => {
    for (const amount of [300, 100, 200]) {
      await createListing({ currency: 'AED', financialMinMinor: amount, financialMaxMinor: amount });
    }
    const amounts = async (sort: string) =>
      (await app.request('GET', `/opportunities?currency=AED&sort=${sort}`)).body.data.items.map(
        (item: { financialMinMinor: number }) => item.financialMinMinor
      );
    assert.deepEqual(await amounts('amount_asc'), [100, 200, 300]);
    assert.deepEqual(await amounts('amount_desc'), [300, 200, 100]);
    assert.deepEqual(await amounts('newest'), [200, 100, 300]);
    const noCurrency = await app.request('GET', '/opportunities?sort=amount_asc');
    assert.equal(noCurrency.body.error.code, 'CURRENCY_REQUIRED_FOR_RANGE');
  });

  it('takes one open report per person and lets an admin resolve it', async () => {
    const { _id } = await createListing();
    const report = () =>
      app.request('POST', `/opportunities/${_id}/report`, { reason: 'fraud', details: 'Fake photos' }, other);
    const replies = await Promise.all([report(), report()]);
    assert.deepEqual(replies.map((r) => r.status).sort(), [201, 409]);
    assert.equal((await app.request('POST', `/opportunities/${_id}/report`, { reason: 'fraud' })).status, 401);

    const open = await app.request('GET', '/admin/reports?status=open', undefined, admin);
    assert.equal(open.body.data.items.length, 1);
    const openReports = async () =>
      (await app.request('GET', '/admin/overview', undefined, admin)).body.data.openReports;
    assert.equal(await openReports(), 1);
    const resolve = () =>
      app.request('POST', `/admin/reports/${open.body.data.items[0]._id}/resolve`, { note: 'Checked.' }, admin);
    assert.equal((await resolve()).status, 200);
    assert.equal((await resolve()).status, 409);
    assert.equal(await openReports(), 0);
    assert.equal((await report()).status, 201, 'a new report is allowed after the last is resolved');
    await setStatus(_id, 'paused');
    assert.equal((await report()).status, 404);
  });
});
