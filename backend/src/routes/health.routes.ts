import { Router } from 'express';
import { handleGetHealth, healthQuerySchema } from '../controllers/health.controller';
import { validateRequest } from '../middleware/validate';

const router = Router();

router.get('/', validateRequest({ query: healthQuerySchema }), handleGetHealth);

export default router;
