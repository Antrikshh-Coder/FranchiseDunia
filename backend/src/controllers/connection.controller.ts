import type { Request, Response } from 'express';
import { z } from 'zod';
import { ConnectionModel, ConversationModel, MessageModel, OpportunityModel } from '../models';
import { AppError } from '../utils/AppError';
import { sendSuccess } from '../utils/apiResponse';

export const createConnectionSchema = z.object({
  recipientId: z.string().trim().min(1),
  opportunityId: z.string().trim().optional().nullable(),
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

export const sendMessageSchema = z.object({
  body: z.string().trim().min(1).max(4000),
});

export async function handleCreateConnection(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }
  const body = req.body as z.infer<typeof createConnectionSchema>;

  if (body.recipientId === req.authUser.id) {
    throw new AppError(400, 'CANNOT_CONNECT_SELF', 'You cannot send a connection request to yourself.');
  }

  if (body.opportunityId) {
    const opp = await OpportunityModel.findById(body.opportunityId);
    if (!opp) {
      throw new AppError(404, 'OPPORTUNITY_NOT_FOUND', 'Referenced opportunity not found.');
    }
  }

  const existing = await ConnectionModel.findOne({
    senderId: req.authUser.id,
    recipientId: body.recipientId,
    opportunityId: body.opportunityId || null,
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
    recipientId: body.recipientId,
    opportunityId: body.opportunityId || null,
    senderRoleContext: body.senderRoleContext,
    introMessage: body.introMessage,
    statedBudget: body.statedBudget || null,
    status: 'pending',
  });

  sendSuccess(res, { connection }, 201);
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

  sendSuccess(res, { items });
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
  if (conn.status !== 'pending') {
    throw new AppError(409, 'ALREADY_RESPONDED', 'This connection request has already been handled.');
  }

  conn.status = decision === 'accept' ? 'accepted' : 'declined';
  conn.respondedAt = new Date();
  if (decision === 'accept' && grantConfidentialAccess) {
    conn.confidentialAccessGranted = true;
  }
  await conn.save();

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

  sendSuccess(res, { connection: conn, conversationId });
}

export async function handleListConversations(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }

  const items = await ConversationModel.find({
    participantIds: req.authUser.id,
  })
    .populate('participantIds', 'fullName headline country roles')
    .populate('opportunityId', 'title slug opportunityType')
    .sort({ lastMessageAt: -1 })
    .lean();

  sendSuccess(res, { items });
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

  sendSuccess(res, { messages });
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
