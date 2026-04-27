import dotenv from 'dotenv';
import path from 'path';

// Load .env file from the server directory first, then fallback to root
dotenv.config({ path: path.join(__dirname, '../.env') });
dotenv.config({ path: path.join(__dirname, '../../.env') });

export const requiredEnv = (key: string, fallback?: string): string => {
  const value = process.env[key] ?? fallback;
  if (!value) {
    throw new Error(`Missing required env var ${key}`);
  }
  return value;
};

export const config = {
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/kmrl',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-not-for-prod',
  mlServiceUrl: process.env.ML_SERVICE_URL || 'http://localhost:8000',
  ollamaHost: process.env.OLLAMA_HOST || 'http://localhost:11434',
  ollamaModel: process.env.OLLAMA_MODEL || 'mistral',
};

// Debug: Log environment variables
console.log('🔍 Environment check:');
console.log('MONGO_URI:', process.env.MONGO_URI ? '✅ Set' : '❌ Not set');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? '✅ Set' : '❌ Not set');
console.log('ML_SERVICE_URL:', process.env.ML_SERVICE_URL ? '✅ Set' : '❌ Not set');


