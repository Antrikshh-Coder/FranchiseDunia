import crypto from 'node:crypto';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { EventModel, EventRegistrationModel, OrganizationModel } from '../models';
import { AppError } from '../utils/AppError';
import { sendSuccess } from '../utils/apiResponse';
import { httpUrl } from '../utils/httpUrl';

export const listEventsQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  format: z.enum(['all', 'in_person', 'virtual', 'hybrid']).optional(),
  city: z.string().trim().max(80).optional(),
  country: z.string().trim().max(80).optional(),
});

export const registerEventSchema = z.object({
  shareProfileWithOrganiser: z.boolean().default(false),
  attendeeNotes: z.string().trim().max(400).optional(),
});

function isTimezone(value: string): boolean {
  try {
    new Intl.DateTimeFormat('en', { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

const eventFields = z.object({
  title: z.string().trim().min(5).max(140),
  category: z.string().trim().min(2).max(60),
  summary: z.string().trim().min(10).max(400),
  description: z.string().trim().min(15).max(5000),
  format: z.enum(['in_person', 'virtual', 'hybrid']),
  ticketingType: z.enum(['free_rsvp', 'external_paid']),
  externalRegistrationUrl: httpUrl.nullable().optional(),
  virtualJoinUrl: httpUrl.nullable().optional(),
  startAt: z.string().datetime(),
  endAt: z.string().datetime(),
  timezone: z.string().trim().max(60).refine(isTimezone, 'Unknown time zone.'),
  country: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(80),
  venueName: z.string().trim().max(120).optional(),
  capacity: z.number().int().min(1).max(10000),
});

export const createEventSchema = eventFields.extend({
  ticketingType: eventFields.shape.ticketingType.default('free_rsvp'),
  timezone: eventFields.shape.timezone.default('UTC'),
  capacity: eventFields.shape.capacity.default(100),
});

/** Built from the fields without defaults, so a field that is not sent keeps its saved value. */
export const updateEventSchema = eventFields
  .partial()
  .refine((data) => Object.keys(data).length > 0, { message: 'Send at least one field to change.' });

function assertTicketLink(ticketingType: string, externalRegistrationUrl?: string | null): void {
  if (ticketingType === 'external_paid' && !externalRegistrationUrl) {
    throw new AppError(
      400,
      'EXTERNAL_URL_REQUIRED',
      'External registration URL is required for paid events.'
    );
  }
}

function assertStartsInFuture(startAt: Date): void {
  if (startAt <= new Date()) {
    const issue = 'The event must start in the future.';
    throw new AppError(400, 'VALIDATION_ERROR', issue, [{ field: 'startAt', issue }]);
  }
}

function assertEndsAfterStart(startAt: Date, endAt: Date): void {
  if (endAt <= startAt) {
    const issue = 'The event must end after it starts.';
    throw new AppError(400, 'VALIDATION_ERROR', issue, [{ field: 'endAt', issue }]);
  }
}

export async function handleListEvents(req: Request, res: Response): Promise<void> {
  const query = req.query as z.infer<typeof listEventsQuerySchema>;
  const filter: Record<string, unknown> = {
    status: 'published',
    endAt: { $gte: new Date() },
    format: { $in: ['in_person', 'virtual', 'hybrid'] },
  };

  if (query.format && query.format !== 'all') {
    filter.format = query.format;
  }
  if (query.city) {
    filter.city = new RegExp(query.city.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  }
  if (query.country && query.country !== 'All Countries') {
    filter.country = query.country;
  }
  if (query.q) {
    const rx = new RegExp(query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: rx }, { summary: rx }, { city: rx }, { country: rx }, { category: rx }];
  }

  const events = await EventModel.find(filter)
    .populate('organizationId', 'name slug verificationStatus')
    .sort({ startAt: 1 })
    .lean();

  sendSuccess(res, { items: events });
}

export async function handleListMyRegistrations(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }

  const registrations = await EventRegistrationModel.find({
    userId: req.authUser.id,
    status: 'confirmed',
  })
    .populate({ path: 'eventId', select: '+virtualJoinUrl -moderationReason' })
    .sort({ registeredAt: -1 })
    .lean();

  sendSuccess(res, {
    registrations: registrations.map((registration) => {
      const event = registration.eventId;
      // An edited event is reviewed again, and its new link is not shown before that.
      return event && event.status !== 'published'
        ? { ...registration, eventId: { ...event, virtualJoinUrl: null } }
        : registration;
    }),
  });
}

export async function handleListMyEvents(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }

  const items = await EventModel.find({ organiserUserId: req.authUser.id })
    .select('+virtualJoinUrl')
    .populate('organizationId', 'name slug verificationStatus')
    .sort({ createdAt: -1 })
    .lean();

  sendSuccess(res, {
    items: items.map((item) => ({
      ...item,
      moderationReason: item.status === 'pending_review' ? null : (item.moderationReason ?? null),
    })),
  });
}

export async function handleUpdateEvent(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }
  const body = req.body as z.infer<typeof updateEventSchema>;
  const event = await EventModel.findById(req.params.id).select('+virtualJoinUrl');
  if (!event) {
    throw new AppError(404, 'NOT_FOUND', 'Event not found.');
  }
  if (event.organiserUserId.toString() !== req.authUser.id) {
    throw new AppError(403, 'NOT_OWNER', 'Only the organiser can change this event.');
  }
  if (event.status === 'cancelled' || event.status === 'completed') {
    throw new AppError(409, 'EVENT_CLOSED', `A ${event.status} event cannot be edited.`);
  }

  const previousStart = event.startAt.getTime();
  event.set(body);
  if (event.startAt.getTime() !== previousStart) assertStartsInFuture(event.startAt);
  assertEndsAfterStart(event.startAt, event.endAt);
  assertTicketLink(event.ticketingType, event.externalRegistrationUrl);
  if (event.ticketingType !== 'external_paid') event.externalRegistrationUrl = null;
  if (event.capacity !== null && event.capacity < event.registeredCount) {
    const issue = `${event.registeredCount} people have already registered.`;
    throw new AppError(400, 'VALIDATION_ERROR', `Capacity is too low: ${issue}`, [
      { field: 'capacity', issue },
    ]);
  }

  event.status = 'pending_review';
  // Always write the status, or an approval at this same moment would publish the new text.
  event.markModified('status');
  await event.save();

  sendSuccess(res, { event });
}

export async function handleGetEventBySlug(req: Request, res: Response): Promise<void> {
  const { slug } = req.params;
  const event = await EventModel.findOne({ slug, status: 'published' })
    .populate('organizationId', 'name slug verificationStatus')
    .select('+virtualJoinUrl');

  if (!event) {
    throw new AppError(404, 'NOT_FOUND', 'Event not found.');
  }

  let viewerRegistration = null;
  let canSeeVirtualUrl = false;

  if (req.authUser) {
    if (
      event.organiserUserId.toString() === req.authUser.id ||
      req.authUser.roles.includes('admin')
    ) {
      canSeeVirtualUrl = true;
    }

    const reg = await EventRegistrationModel.findOne({
      eventId: event._id,
      userId: req.authUser.id,
      status: 'confirmed',
    }).lean();

    if (reg) {
      viewerRegistration = reg;
      canSeeVirtualUrl = true;
    }
  }

  const safeEvent = event.toObject() as Record<string, unknown>;
  if (!canSeeVirtualUrl) {
    delete safeEvent.virtualJoinUrl;
  }

  sendSuccess(res, { event: safeEvent, viewerRegistration });
}

export async function handleCreateEvent(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }
  const body = req.body as z.infer<typeof createEventSchema>;

  const startAt = new Date(body.startAt);
  const endAt = new Date(body.endAt);
  assertTicketLink(body.ticketingType, body.externalRegistrationUrl);
  assertStartsInFuture(startAt);
  assertEndsAfterStart(startAt, endAt);

  let org = await OrganizationModel.findOne({ ownerUserId: req.authUser.id });
  if (!org) {
    org = await OrganizationModel.create({
      ownerUserId: req.authUser.id,
      name: `${req.authUser.fullName} Events`,
      slug: `events-org-${Date.now().toString(36)}`,
      entityType: 'event_organiser',
      headquartersCountry: body.country,
      headquartersCity: body.city,
    });
  }

  const slugBase = body.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 72);

  const event = await EventModel.create({
    organiserUserId: req.authUser.id,
    organizationId: org._id,
    title: body.title,
    slug: `${slugBase}-${Date.now().toString(36)}`,
    category: body.category,
    summary: body.summary,
    description: body.description,
    format: body.format,
    ticketingType: body.ticketingType,
    externalRegistrationUrl:
      body.ticketingType === 'external_paid' ? body.externalRegistrationUrl : null,
    virtualJoinUrl: body.virtualJoinUrl ?? null,
    startAt,
    endAt,
    timezone: body.timezone,
    country: body.country,
    city: body.city,
    venueName: body.venueName,
    capacity: body.capacity,
    status: 'pending_review',
    isSampleSeed: false,
  });

  sendSuccess(res, { event }, 201);
}

export async function handleRegisterForEvent(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }
  const { id } = req.params;
  const { shareProfileWithOrganiser, attendeeNotes } = req.body as z.infer<typeof registerEventSchema>;

  const event = await EventModel.findById(id);
  if (!event || event.status !== 'published') {
    throw new AppError(404, 'NOT_FOUND', 'Event not found.');
  }
  if (event.ticketingType === 'external_paid') {
    throw new AppError(
      400,
      'EXTERNAL_REGISTRATION_REQUIRED',
      'This paid event uses external organiser registration.'
    );
  }
  if (event.endAt < new Date()) {
    throw new AppError(400, 'EVENT_ENDED', 'This event has already ended.');
  }

  const existing = await EventRegistrationModel.findOne({
    eventId: event._id,
    userId: req.authUser.id,
    status: 'confirmed',
  });
  if (existing) {
    throw new AppError(409, 'ALREADY_REGISTERED', 'You are already registered for this event.');
  }

  // Atomic capacity reservation
  const updatedEvent = await EventModel.findOneAndUpdate(
    {
      _id: event._id,
      $or: [{ capacity: null }, { $expr: { $lt: ['$registeredCount', '$capacity'] } }],
    },
    { $inc: { registeredCount: 1 } },
    { new: true }
  );

  if (!updatedEvent) {
    throw new AppError(409, 'EVENT_FULL', 'Event capacity has been reached.');
  }

  const passCode = `FD-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const registration = await EventRegistrationModel.create({
    eventId: event._id,
    userId: req.authUser.id,
    status: 'confirmed',
    passCode,
    shareProfileWithOrganiser,
    attendeeNotes,
  }).catch(async (err: unknown) => {
    // Give the seat back, for example when two clicks arrive at once.
    await EventModel.updateOne({ _id: event._id }, { $inc: { registeredCount: -1 } });
    if ((err as { code?: number }).code === 11000) {
      throw new AppError(409, 'ALREADY_REGISTERED', 'You are already registered for this event.');
    }
    throw err;
  });

  sendSuccess(
    res,
    {
      registration: {
        id: registration._id.toString(),
        passCode: registration.passCode,
        status: registration.status,
        shareProfileWithOrganiser: registration.shareProfileWithOrganiser,
      },
    },
    201
  );
}
