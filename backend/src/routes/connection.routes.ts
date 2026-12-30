import { Router } from 'express';
import {
  createConnectionSchema,
  handleCreateConnection,
  handleGetConversationMessages,
  handleListConnections,
  handleListConversations,
  handleRespondConnection,
  handleSendMessage,
  handleUpdateEnquiryStatus,
  respondConnectionSchema,
  sendMessageSchema,
  updateEnquiryStatusSchema,
} from '../controllers/connection.controller';
import { requireAuth, requireVerifiedEmail } from '../middleware/auth';
import { connectionLimiter } from '../middleware/rateLimit';
import { validateRequest } from '../middleware/validate';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.post(
  '/connections',
  requireAuth,
  requireVerifiedEmail,
  connectionLimiter,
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

router.patch(
  '/connections/:id/status',
  requireAuth,
  validateRequest({ body: updateEnquiryStatusSchema }),
  asyncHandler(handleUpdateEnquiryStatus)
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
