import { Router } from 'express';
import {
  createConnectionSchema,
  handleCreateConnection,
  handleGetConversationMessages,
  handleListConnections,
  handleListConversations,
  handleRespondConnection,
  handleSendMessage,
  respondConnectionSchema,
  sendMessageSchema,
} from '../controllers/connection.controller';
import { requireAuth } from '../middleware/auth';
import { validateRequest } from '../middleware/validate';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.post(
  '/connections',
  requireAuth,
  validateRequest({ body: createConnectionSchema }),
  asyncHandler(handleCreateConnection)
);
router.get('/connections', requireAuth, asyncHandler(handleListConnections));
router.post(
  '/connections/:id/respond',
  requireAuth,
  validateRequest({ body: respondConnectionSchema }),
  asyncHandler(handleRespondConnection)
);

router.get('/conversations', requireAuth, asyncHandler(handleListConversations));
router.get('/conversations/:id/messages', requireAuth, asyncHandler(handleGetConversationMessages));
router.post(
  '/conversations/:id/messages',
  requireAuth,
  validateRequest({ body: sendMessageSchema }),
  asyncHandler(handleSendMessage)
);

export default router;
