import { Router } from 'express';
import adminRoutes from './admin.routes';
import authRoutes from './auth.routes';
import connectionRoutes from './connection.routes';
import eventRoutes from './event.routes';
import healthRoutes from './health.routes';
import inquiryRoutes from './inquiry.routes';
import opportunityRoutes from './opportunity.routes';
import organizationRoutes from './organization.routes';
import savedRoutes from './saved.routes';
import verificationRoutes from './verification.routes';

const apiRouter = Router();

apiRouter.use('/health', healthRoutes);
apiRouter.use('/auth', authRoutes);
apiRouter.use('/opportunities', opportunityRoutes);
apiRouter.use('/events', eventRoutes);
apiRouter.use('/organizations', organizationRoutes);
apiRouter.use('/saved', savedRoutes);
apiRouter.use('/', connectionRoutes);
apiRouter.use('/verifications', verificationRoutes);
apiRouter.use('/admin', adminRoutes);
apiRouter.use('/inquiries', inquiryRoutes);

export default apiRouter;
