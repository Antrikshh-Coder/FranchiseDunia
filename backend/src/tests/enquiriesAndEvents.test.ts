import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import mongoose from 'mongoose';
import { daysFromNow, eventInput, LISTING, startTestApp, type TestApp, type TestUser } from './helpers/testApp';

let app: TestApp;
let owner: TestUser;
let investor: TestUser;
let admin: TestUser;

before(async () => {
  app = await startTestApp('enquiries');
  owner = await app.createUser('owner', { roles: ['registered_user', 'event_organiser'] });
  investor = await app.createUser('investor');
  admin = await app.createUser('admin', { roles: ['registered_user', 'admin'] });
});
after(() => app?.close());

async function publishListing(fields: Record<string, unknown> = {}): Promise<string> {
  const res = await app.request('POST', '/opportunities', { ...LISTING, ...fields }, owner);
  const id = res.body.data.opportunity._id;
  await app.request('POST', `/admin/opportunities/${id}/decision`, { decision: 'approve' }, admin);
  return id;
}
const connect = (opportunityId: string | null, recipientId = owner.id, user = investor) =>
  app.request(
    'POST',
    '/connections',
    { recipientId, opportunityId, introMessage: 'I would like to know more.' },
    user
  );
const listConnections = async (direction: string, user: TestUser, id: string) =>
  (await app.request('GET', `/connections?direction=${direction}`, undefined, user)).body.data.items.find(
    (item: { _id: string }) => item._id === id
  );

describe('Enquiries', () => {
  it('needs a published listing and its real owner', async () => {
    const id = await publishListing();
    const wrong = await connect(id, admin.id);
    assert.equal(wrong.status, 400);
    assert.equal(wrong.body.error.code, 'RECIPIENT_MISMATCH');
    assert.equal((await connect(new mongoose.Types.ObjectId().toString())).status, 404);
    await app.request('PATCH', `/opportunities/${id}/status`, { status: 'paused' }, owner);
    assert.equal((await connect(id)).status, 404);
  });

  it('shows email addresses only after the request is accepted', async () => {
    const id = await publishListing();
    const conn = (await connect(id)).body.data.connection._id;
    const mail = await app.waitForEmail(owner.email, /new enquiry/);
    assert.ok(!JSON.stringify(mail.paragraphs).includes(investor.email));

    let incoming = await listConnections('incoming', owner, conn);
    assert.equal(incoming.senderId.fullName, 'Test investor');
    assert.equal(incoming.senderId.email, undefined);
    assert.equal(incoming.enquiryStatus, 'new');
    assert.equal((await listConnections('outgoing', investor, conn)).recipientId.email, undefined);

    await app.request('POST', `/connections/${conn}/respond`, { decision: 'accept' }, owner);
    await app.waitForEmail(investor.email, /accepted/);
    incoming = await listConnections('incoming', owner, conn);
    assert.equal(incoming.senderId.email, investor.email);
    assert.equal((await listConnections('outgoing', investor, conn)).recipientId.email, owner.email);
  });

  it('saves the status with its history, and a repeat changes nothing', async () => {
    const conn = (await connect(await publishListing())).body.data.connection._id;
    const set = (status: string, user: TestUser) =>
      app.request('PATCH', `/connections/${conn}/status`, { status }, user);
    assert.equal((await set('contacted', investor)).status, 403);
    assert.equal((await set('won', owner)).status, 400);

    const res = await set('contacted', owner);
    assert.equal(res.body.data.connection.enquiryStatus, 'contacted');
    assert.equal(res.body.data.connection.enquiryStatusHistory.length, 1);
    assert.ok(res.body.data.connection.enquiryStatusHistory[0].changedAt);
    await app.waitForEmail(investor.email, /new status/);

    const repeat = await set('contacted', owner);
    assert.equal(repeat.body.data.connection.enquiryStatusHistory.length, 1);
    await set('closed', owner);
    const seen = await listConnections('outgoing', investor, conn);
    assert.deepEqual(
      seen.enquiryStatusHistory.map((entry: { status: string }) => entry.status),
      ['contacted', 'closed']
    );
    await app.waitForEmail(investor.email, /new status/);
    assert.ok(!app.emails.some((mail) => /new status/.test(mail.subject)), 'no email for the repeat');
  });

  it('fills in the status of requests made before this feature', async () => {
    const conn = (await connect(await publishListing())).body.data.connection._id;
    await mongoose.connection
      .collection('connections')
      .updateOne(
        { _id: new mongoose.Types.ObjectId(conn as string) },
        { $unset: { enquiryStatus: 1, enquiryStatusHistory: 1 } }
      );
    const old = await listConnections('incoming', owner, conn);
    assert.equal(old.enquiryStatus, 'new');
    assert.deepEqual(old.enquiryStatusHistory, []);
    const res = await app.request('PATCH', `/connections/${conn}/status`, { status: 'contacted' }, owner);
    assert.equal(res.body.data.connection.enquiryStatusHistory.length, 1);
  });

  it('keeps the owner of a confidential listing anonymous until access is granted', async () => {
    const run = async (grantConfidentialAccess: boolean) => {
      const conn = (await connect(await publishListing({ confidentialMode: true }))).body.data.connection._id;
      const accepted = await app.request(
        'POST',
        `/connections/${conn}/respond`,
        { decision: 'accept', grantConfidentialAccess },
        owner
      );
      const convo = accepted.body.data.conversationId;
      await app.request('POST', `/conversations/${convo}/messages`, { body: 'Hello' }, owner);
      const conversations = (await app.request('GET', '/conversations', undefined, investor)).body.data.items;
      return {
        connection: await listConnections('outgoing', investor, conn),
        conversation: conversations.find((item: { _id: string }) => item._id === convo),
        messages: (await app.request('GET', `/conversations/${convo}/messages`, undefined, investor)).body.data.messages,
      };
    };

    const hidden = await run(false);
    assert.equal(hidden.connection.recipientId, null);
    assert.ok(!JSON.stringify(hidden).includes('Test owner'));
    assert.ok(!JSON.stringify(hidden).includes(owner.id), 'the id also appears on public listings');
    assert.ok(JSON.stringify(hidden.conversation).includes('Test investor'));
    const granted = await run(true);
    assert.equal(granted.connection.recipientId.fullName, 'Test owner');
    assert.ok(JSON.stringify(granted.conversation).includes('Test owner'));
    assert.ok(JSON.stringify(granted.messages).includes('Test owner'));
  });

  it('needs a listing, so nobody can look up who an id belongs to', async () => {
    assert.equal((await connect(null)).status, 400);
    const listing = await publishListing({ confidentialMode: true });
    const sent = await app.request(
      'POST',
      '/connections',
      { opportunityId: listing, introMessage: 'I would like to know more.' },
      investor
    );
    assert.equal(sent.status, 201);
    assert.ok(!JSON.stringify(sent.body).includes(owner.id));
  });

  it('opens one conversation when Accept is clicked twice', async () => {
    const conn = (await connect(await publishListing())).body.data.connection._id;
    const accept = () => app.request('POST', `/connections/${conn}/respond`, { decision: 'accept' }, owner);
    const replies = await Promise.all([accept(), accept()]);
    assert.deepEqual(replies.map((reply) => reply.status).sort(), [200, 409]);
  });

  it('keeps a conversation private to its two members', async () => {
    const outsider = await app.createUser('outsider');
    const conn = (await connect(await publishListing())).body.data.connection._id;
    const accepted = await app.request('POST', `/connections/${conn}/respond`, { decision: 'accept' }, owner);
    const convo = accepted.body.data.conversationId;
    const path = `/conversations/${convo}/messages`;
    const listed = async (user: TestUser) =>
      (await app.request('GET', '/conversations', undefined, user)).body.data.items.some(
        (item: { _id: string }) => item._id === convo
      );

    for (const user of [outsider, admin]) {
      const read = await app.request('GET', path, undefined, user);
      const write = await app.request('POST', path, { body: 'Let me in.' }, user);
      for (const reply of [read, write]) {
        assert.equal(reply.status, 403);
        assert.equal(reply.body.error.code, 'NOT_PARTICIPANT');
      }
      assert.equal(await listed(user), false);
      for (const direction of ['incoming', 'outgoing']) {
        assert.equal(await listConnections(direction, user, conn), undefined);
      }
    }
    for (const user of [owner, investor]) {
      const read = await app.request('GET', path, undefined, user);
      assert.equal(read.status, 200);
      assert.equal(read.body.data.messages.length, 1, 'nothing was added');
      assert.equal(await listed(user), true);
    }
  });

  it('still works when emails cannot be sent', async () => {
    const { setEmailTransportForTests } = await import('../services/email.service');
    setEmailTransportForTests(() => Promise.reject(new Error('email service is down')));
    try {
      assert.equal((await connect(await publishListing())).status, 201);
    } finally {
      setEmailTransportForTests(async (message) => {
        app.emails.push(message);
      });
    }
  });
});

describe('Events', () => {
  const create = (fields: Record<string, unknown> = {}) =>
    app.request('POST', '/events', { ...eventInput(), ...fields }, owner);
  const approve = (id: string) =>
    app.request('POST', `/admin/events/${id}/decision`, { decision: 'approve' }, admin);
  const publicSlugs = async () =>
    (await app.request('GET', '/events')).body.data.items.map((item: { slug: string }) => item.slug);

  it('appears after approval, with the join link for registered people only', async () => {
    const event = (await create()).body.data.event;
    assert.equal(event.status, 'pending_review');
    assert.ok(!(await publicSlugs()).includes(event.slug));
    const overview = await app.request('GET', '/admin/overview', undefined, admin);
    assert.ok(overview.body.data.pendingEvents >= 1);
    const queue = await app.request('GET', '/admin/events?status=pending_review', undefined, admin);
    assert.equal(queue.body.data.items[0].organiserUserId.email, owner.email);
    const queued = queue.body.data.items.find((item: { _id: string }) => item._id === event._id);
    assert.equal(queued.virtualJoinUrl, 'https://meet.example.com/abc', 'admins review the link too');

    assert.equal((await approve(event._id)).body.data.event.status, 'published');
    await app.waitForEmail(owner.email, /event is live/);
    assert.ok((await publicSlugs()).includes(event.slug));
    assert.ok(!JSON.stringify((await app.request('GET', '/events')).body).includes('meet.example.com'));

    const link = async (user?: TestUser) =>
      (await app.request('GET', `/events/${event.slug}`, undefined, user)).body.data.event.virtualJoinUrl;
    assert.equal(await link(), undefined);
    assert.equal(await link(investor), undefined);
    for (const user of [owner, admin]) assert.equal(await link(user), 'https://meet.example.com/abc');
    assert.equal((await app.request('POST', `/events/${event._id}/register`, {}, investor)).status, 201);
    assert.equal(await link(investor), 'https://meet.example.com/abc');
  });

  it('counts one seat for a double click, hides an unreviewed link, and drops past events', async () => {
    const event = (await create()).body.data.event;
    await approve(event._id);
    const register = () => app.request('POST', `/events/${event._id}/register`, {}, investor);
    const replies = await Promise.all([register(), register(), register()]);
    assert.deepEqual(replies.map((reply) => reply.status).sort(), [201, 409, 409]);
    const { EventModel } = await import('../models');
    assert.equal((await EventModel.findById(event._id)).registeredCount, 1);

    const pass = async () =>
      (await app.request('GET', '/events/registrations/mine', undefined, investor)).body.data.registrations.find(
        (item: { eventId: { _id: string } }) => item.eventId._id === event._id
      ).eventId;
    assert.equal((await pass()).virtualJoinUrl, 'https://meet.example.com/abc');
    await app.request('PATCH', `/events/${event._id}`, { virtualJoinUrl: 'https://new.example.com' }, owner);
    assert.equal((await pass()).virtualJoinUrl, null);
    await app.request(
      'POST',
      `/admin/events/${event._id}/decision`,
      { decision: 'reject', reason: 'A private note to the organiser.' },
      admin
    );
    assert.ok(!('moderationReason' in (await pass())));

    const past = (await create()).body.data.event;
    await approve(past._id);
    await EventModel.updateOne({ _id: past._id }, { $set: { endAt: new Date(Date.now() - 1000) } });
    assert.ok(!(await publicSlugs()).includes(past.slug));
  });

  it('refuses impossible dates and unsafe links', async () => {
    const bad = [
      { endAt: daysFromNow(9) },
      { startAt: daysFromNow(-1), endAt: daysFromNow(1) },
      { virtualJoinUrl: 'javascript:alert(1)' },
      { timezone: 'Mars/Base' },
      { ticketingType: 'external_paid' },
      { ticketingType: 'external_paid', externalRegistrationUrl: 'javascript:alert(1)' },
    ];
    for (const fields of bad) assert.equal((await create(fields)).status, 400, JSON.stringify(fields));
    assert.equal((await create({ virtualJoinUrl: undefined })).status, 201);
  });

  it('lets the organiser see and edit their events, and sends them back to review', async () => {
    const event = (await create()).body.data.event;
    const reason = 'Please add the full agenda.';
    await app.request('POST', `/admin/events/${event._id}/decision`, { decision: 'reject', reason }, admin);
    const mine = async () =>
      (await app.request('GET', '/events/mine', undefined, owner)).body.data.items.find(
        (item: { _id: string }) => item._id === event._id
      );
    assert.equal((await mine()).moderationReason, reason);
    assert.equal((await mine()).virtualJoinUrl, 'https://meet.example.com/abc');

    const edit = (body: unknown, user = owner) => app.request('PATCH', `/events/${event._id}`, body, user);
    assert.equal((await edit({ city: 'Pune' }, investor)).status, 403);
    assert.equal((await edit({ endAt: daysFromNow(1) })).status, 400);
    assert.equal((await edit({ summary: 'A longer and better summary.' })).status, 200);
    const saved = await mine();
    assert.equal(saved.status, 'pending_review');
    assert.equal(saved.moderationReason, null);
    assert.equal(saved.capacity, 5, 'a field that was not sent keeps its value');
    assert.equal(saved.timezone, 'Asia/Kolkata');
    assert.equal(saved.virtualJoinUrl, 'https://meet.example.com/abc');
  });

  it('keeps capacity above the number of registered people and closes finished events', async () => {
    const event = (await create()).body.data.event;
    await approve(event._id);
    await app.request('POST', `/events/${event._id}/register`, {}, investor);
    await app.request('POST', `/events/${event._id}/register`, {}, admin);
    const edit = (body: unknown) => app.request('PATCH', `/events/${event._id}`, body, owner);
    assert.equal((await edit({ capacity: 1 })).status, 400);
    assert.equal((await edit({ capacity: 2 })).status, 200);

    const { EventModel } = await import('../models');
    await EventModel.updateOne({ _id: event._id }, { $set: { status: 'cancelled' } });
    assert.equal((await edit({ capacity: 9 })).status, 409);
    assert.equal((await approve(event._id)).status, 409);
  });
});
