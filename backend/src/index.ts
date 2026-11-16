import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import mongoose from 'mongoose';
import { ENV } from './config/env.js';
import { connectDB, closeDB, getDBStatus } from './config/database.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import franchiseRoutes from './routes/franchiseRoutes.js';
import businessSaleRoutes from './routes/businessSaleRoutes.js';
import partnershipRoutes from './routes/partnershipRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import brandRoutes from './routes/brandRoutes.js';
import enquiryRoutes from './routes/enquiryRoutes.js';
import savedRoutes from './routes/savedRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import statsRoutes from './routes/statsRoutes.js';

const app = express();

// Middleware
app.use(
  cors({
    origin: [ENV.CLIENT_URL, 'http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
if (ENV.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Health check endpoint (Strict Task 5 Compliance)
app.get('/api/health', (_req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  const dbStateMap: Record<number, string> = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  const status = isDbConnected ? 'healthy' : 'degraded';
  const database = dbStateMap[mongoose.connection.readyState] || 'disconnected';

  res.status(isDbConnected ? 200 : 503).json({
    status,
    database,
    platform: 'FranchiseDunia API',
    timestamp: new Date().toISOString(),
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/franchises', franchiseRoutes);
app.use('/api/business-sales', businessSaleRoutes);
app.use('/api/partnerships', partnershipRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/brands', brandRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/saved', savedRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/stats', statsRoutes);

// Catch-all Error handlers
app.use(notFoundHandler);
app.use(errorHandler);

// Connect DB & Start Server
let server: any = null;

const startServer = async () => {
  console.log('🔄 Initializing FranchiseDunia backend services...');
  const dbConnected = await connectDB();
  
  if (!dbConnected) {
    console.warn('⚠️ Server proceeding with resilient development fallback mode while MongoDB is connecting.');
  }

  server = app.listen(ENV.PORT, '127.0.0.1', () => {
    console.log(`🚀 FranchiseDunia API Server running on http://127.0.0.1:${ENV.PORT} [${ENV.NODE_ENV}]`);
    console.log(`🌐 Base URL: http://localhost:${ENV.PORT}/api`);
  });
};

// Graceful Shutdown handling
const handleGracefulShutdown = async (signal: string) => {
  console.log(`\n🛑 Received ${signal}. Commencing graceful server shutdown...`);
  if (server) {
    server.close(() => {
      console.log('HTTP server closed.');
    });
  }
  await closeDB();
  process.exit(0);
};

process.on('SIGINT', () => handleGracefulShutdown('SIGINT'));
process.on('SIGTERM', () => handleGracefulShutdown('SIGTERM'));

startServer();

export default app;
