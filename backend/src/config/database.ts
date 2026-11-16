import mongoose from 'mongoose';
import { ENV } from './env.js';

let isConnected = false;

export const connectDB = async (): Promise<boolean> => {
  if (isConnected && mongoose.connection.readyState === 1) {
    return true;
  }

  try {
    mongoose.set('strictQuery', false);
    
    // Mask credentials if present for safe terminal logging
    const safeUri = ENV.MONGODB_URI.replace(/\/\/(.*):(.*)@/, '//***:***@');
    console.log(`Connecting to MongoDB at: ${safeUri}`);

    await mongoose.connect(ENV.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      autoIndex: true,
    });

    isConnected = true;
    console.log('MongoDB connected successfully');

    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB runtime connection error:', err.message);
      isConnected = false;
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB connection lost. Attempting reconnect...');
      isConnected = false;
    });

    mongoose.connection.on('reconnected', () => {
      console.log('MongoDB reconnected successfully');
      isConnected = true;
    });

    return true;
  } catch (error: any) {
    console.error('MongoDB connection failed:', error.message);
    isConnected = false;
    return false;
  }
};

export const getDBStatus = (): boolean => {
  return mongoose.connection.readyState === 1;
};

export const closeDB = async (): Promise<void> => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
    console.log('MongoDB connection closed cleanly');
  }
};

