import type { Request, Response } from 'express';
import { z } from 'zod';
import {
  ConnectionModel,
  ConversationModel,
  ENQUIRY_STATUSES,
  MessageModel,
  OpportunityModel,
  UserModel,
} from '../models';
import {
  notifyEnquiryAnswered,
  notifyEnquiryStatus,
  notifyNewEnquiry,
} from '../services/notification.service';
import { AppError } from '../utils/AppError';
import { sendSuccess } from '../utils/apiResponse';

export const createConnectionSchema = z.object({
  opportunityId: z.string().trim().min(1),
  /** Not needed: the request goes to the owner of the listing. */
  recipientId: z.string().trim().optional(),
  senderRoleContext: z.string().trim().min(2).max(60).default('investor'),
  introMessage: z.string().trim().min(10).max(1000),
  statedBudget: z
    .object({
      amountMinor: z.number().int().min(0),
      currency: z.string().trim().length(3),
    })
    .optional()
    .nullable(),
});

export const respondConnectionSchema = z.object({
  decision: z.enum(['accept', 'decline']),
  grantConfidentialAccess: z.boolean().optional().default(false),
});

export const updateEnquiryStatusSchema = z.object({
  status: z.enum(ENQUIRY_STATUSES),
});

export const sendMessageSchema = z.object({
  body: z.string().trim().min(1).max(4000),
});

export async function handleCreateConnection(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }
  const body = req.body as z.infer<typeof createConnectionSchema>;

  const listing = await OpportunityModel.findOne({ _id: body.opportunityId, status: 'published' });
  if (!listing) {
    throw new AppError(404, 'OPPORTUNITY_NOT_FOUND', 'Referenced opportunity not found.');
  }
  const recipientId = listing.ownerUserId.toString();
  if (body.recipientId && body.recipientId !== recipientId) {
    throw new AppError(400, 'RECIPIENT_MISMATCH', 'The recipient does not own this opportunity.');
  }
  if (recipientId === req.authUser.id) {
    throw new AppError(400, 'CANNOT_CONNECT_SELF', 'You cannot send a connection request to yourself.');
  }
  if (!(await UserModel.exists({ _id: recipientId, accountStatus: 'active' }))) {
    throw new AppError(404, 'RECIPIENT_NOT_FOUND', 'This member was not found.');
  }

  const existing = await ConnectionModel.findOne({
    senderId: req.authUser.id,
    recipientId,
    opportunityId: listing._id,
    status: { $in: ['pending', 'accepted'] },
  });

  if (existing) {
    throw new AppError(
      409,
      'DUPLICATE_CONNECTION',
      'A connection request or active conversation already exists for this opportunity.'
    );
  }

  const connection = await ConnectionModel.create({
    senderId: req.authUser.id,
    recipientId,
    opportunityId: listing._id,
    senderRoleContext: body.senderRoleContext,
    introMessage: body.introMessage,
    statedBudget: body.statedBudget || null,
    status: 'pending',
  });
  notifyNewEnquiry(connection.recipientId, req.authUser.fullName, listing.title);

  // Without the recipient, because the owner of a confidential listing is anonymous.
  sendSuccess(
    res,
    {
      connection: {
        _id: connection._id,
        opportunityId: connection.opportunityId,
        status: connection.status,
        createdAt: connection.createdAt,
      },
    },
    201
  );
}

export async function handleListConnections(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }

  const direction = req.query.direction === 'outgoing' ? 'outgoing' : 'incoming';
  const filter =
    direction === 'outgoing'
      ? { senderId: req.authUser.id }
      : { recipientId: req.authUser.id };

  const items = await ConnectionModel.find(filter)
    .populate('senderId', 'fullName email headline country')
    .populate('recipientId', 'fullName email headline country')
    .populate('opportunityId', 'title slug opportunityType confidentialMode')
    .sort({ createdAt: -1 })
    .lean();

  sendSuccess(res, {
    items: items.map((item) => {
      const hideOwner =
        direction === 'outgoing' &&
        item.opportunityId?.confidentialMode &&
        !item.confidentialAccessGranted;
      const showEmail = item.status === 'accepted';
      return {
        ...item,
        senderId: showEmail ? item.senderId : withoutEmail(item.senderId),
        recipientId: hideOwner
          ? null
          : showEmail
            ? item.recipientId
            : withoutEmail(item.recipientId),
        // Requests made before this feature have neither field.
        enquiryStatus: item.enquiryStatus ?? 'new',
        enquiryStatusHistory: item.enquiryStatusHistory ?? [],
      };
    }),
  });
}

function withoutEmail<T extends { email?: string } | null | undefined>(user: T): T {
  if (!user) return user;
  const rest = { ...user };
  delete rest.email;
  return rest;
}

export async function handleUpdateEnquiryStatus(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }
  const { status } = req.body as z.infer<typeof updateEnquiryStatusSchema>;
  const conn = await ConnectionModel.findById(req.params.id);
  if (!conn) {
    throw new AppError(404, 'NOT_FOUND', 'Connection request not found.');
  }
  if (conn.recipientId.toString() !== req.authUser.id) {
    throw new AppError(403, 'NOT_RECIPIENT', 'Only the listing owner can change the enquiry status.');
  }

  const updated =
    conn.enquiryStatus === status
      ? null
      : await ConnectionModel.findOneAndUpdate(
          { _id: conn._id, enquiryStatus: { $ne: status } },
          {
            $set: { enquiryStatus: status },
            $push: { enquiryStatusHistory: { status, changedAt: new Date() } },
          },
          { new: true }
        );
  if (updated) {
    notifyEnquiryStatus(conn.senderId, status, await getListingTitle(conn.opportunityId));
  }

  const current = updated ?? conn;
  sendSuccess(res, {
    connection: {
      _id: current._id,
      enquiryStatus: current.enquiryStatus,
      enquiryStatusHistory: current.enquiryStatusHistory,
    },
  });
}

async function getListingTitle(opportunityId: unknown): Promise<string | null> {
  if (!opportunityId) return null;
  const listing = await OpportunityModel.findById(opportunityId).select('title');
  return listing?.title ?? null;
}

export async function handleRespondConnection(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }
  const { id } = req.params;
  const { decision, grantConfidentialAccess } = req.body as z.infer<typeof respondConnectionSchema>;

  const conn = await ConnectionModel.findById(id);
  if (!conn) {
    throw new AppError(404, 'NOT_FOUND', 'Connection request not found.');
  }
  if (conn.recipientId.toString() !== req.authUser.id) {
    throw new AppError(403, 'NOT_RECIPIENT', 'Only the recipient can respond to this request.');
  }

  // The status is part of the filter, so two clicks at once cannot open two conversations.
  const updated = await ConnectionModel.findOneAndUpdate(
    { _id: conn._id, status: 'pending' },
    {
      $set: {
        status: decision === 'accept' ? 'accepted' : 'declined',
        respondedAt: new Date(),
        confidentialAccessGranted: decision === 'accept' && grantConfidentialAccess,
      },
    },
    { new: true }
  );
  if (!updated) {
    throw new AppError(409, 'ALREADY_RESPONDED', 'This connection request has already been handled.');
  }

  let conversationId: string | null = null;
  if (decision === 'accept') {
    const conversation = await ConversationModel.create({
      connectionId: conn._id,
      participantIds: [conn.senderId, conn.recipientId],
      opportunityId: conn.opportunityId || null,
      lastMessagePreview: conn.introMessage.slice(0, 120),
      lastMessageAt: new Date(),
    });
    await MessageModel.create({
      conversationId: conversation._id,
      senderId: conn.senderId,
      body: conn.introMessage,
    });
    conversationId = conversation._id.toString();
  }
  notifyEnquiryAnswered(
    conn.senderId,
    decision === 'accept',
    await getListingTitle(conn.opportunityId)
  );

  sendSuccess(res, { connection: updated, conversationId });
}

export async function handleListConversations(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }

  const items = await ConversationModel.find({
    participantIds: req.authUser.id,
  })
    .populate('participantIds', 'fullName headline country roles')
    .populate('opportunityId', 'title slug opportunityType confidentialMode')
    .populate('connectionId', 'senderId confidentialAccessGranted')
    .sort({ lastMessageAt: -1 })
    .lean();

  const viewerId = req.authUser.id;
  sendSuccess(res, {
    items: items.map((item) => ({
      ...item,
      connectionId: item.connectionId?._id ?? null,
      participantIds: isOwnerHidden(item.opportunityId, item.connectionId, viewerId)
        ? item.participantIds.map((user: { _id: { toString(): string } }) =>
            user._id.toString() === viewerId ? user : HIDDEN_OWNER
          )
        : item.participantIds,
    })),
  });
}

const HIDDEN_OWNER = { _id: 'hidden-owner', fullName: 'Listing Owner' };

/** The owner of a confidential listing stays anonymous until they grant access. */
function isOwnerHidden(
  listing: { confidentialMode?: boolean } | null | undefined,
  connection:
    | { senderId: { toString(): string }; confidentialAccessGranted?: boolean }
    | null
    | undefined,
  viewerId: string
): boolean {
  return Boolean(
    listing?.confidentialMode &&
      connection &&
      connection.senderId.toString() === viewerId &&
      !connection.confidentialAccessGranted
  );
}

export async function handleGetConversationMessages(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }
  const { id } = req.params;

  const convo = await ConversationModel.findById(id);
  if (!convo) {
    throw new AppError(404, 'NOT_FOUND', 'Conversation not found.');
  }
  const isParticipant = convo.participantIds.some(
    (p: { toString(): string }) => p.toString() === req.authUser?.id
  );
  if (!isParticipant) {
    throw new AppError(403, 'NOT_PARTICIPANT', 'You do not have access to this conversation.');
  }

  const messages = await MessageModel.find({ conversationId: convo._id })
    .populate('senderId', 'fullName')
    .sort({ createdAt: 1 })
    .lean();

  const [listing, connection] = await Promise.all([
    OpportunityModel.findById(convo.opportunityId).select('confidentialMode'),
    ConnectionModel.findById(convo.connectionId).select('senderId confidentialAccessGranted'),
  ]);
  const viewerId = req.authUser.id;
  const hideOwner = isOwnerHidden(listing, connection, viewerId);

  sendSuccess(res, {
    messages: messages.map((message) =>
      hideOwner && message.senderId && message.senderId._id.toString() !== viewerId
        ? { ...message, senderId: HIDDEN_OWNER }
        : message
    ),
  });
}

export async function handleSendMessage(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }
  const { id } = req.params;
  const { body } = req.body as z.infer<typeof sendMessageSchema>;

  const convo = await ConversationModel.findById(id);
  if (!convo) {
    throw new AppError(404, 'NOT_FOUND', 'Conversation not found.');
  }
  const isParticipant = convo.participantIds.some(
    (p: { toString(): string }) => p.toString() === req.authUser?.id
  );
  if (!isParticipant) {
    throw new AppError(403, 'NOT_PARTICIPANT', 'You do not have access to this conversation.');
  }
  if (convo.isBlocked) {
    throw new AppError(403, 'CONVERSATION_BLOCKED', 'Messaging is disabled on this thread.');
  }

  const message = await MessageModel.create({
    conversationId: convo._id,
    senderId: req.authUser.id,
    body,
  });

  convo.lastMessagePreview = body.slice(0, 120);
  convo.lastMessageAt = new Date();
  await convo.save();

  const populated = await MessageModel.findById(message._id).populate('senderId', 'fullName').lean();
  sendSuccess(res, { message: populated }, 201);
}
