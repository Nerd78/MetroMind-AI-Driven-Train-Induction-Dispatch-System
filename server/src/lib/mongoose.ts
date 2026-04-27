import mongoose from 'mongoose';
import { config } from '../loadEnv';

export async function connectToDatabase(): Promise<typeof mongoose | null> {
  try {
    const uri = config.mongoUri;
    console.log('🔗 Attempting to connect to MongoDB...');
    console.log('📍 URI:', uri.replace(/\/\/.*@/, '//***:***@')); // Hide credentials in logs
    
    if (mongoose.connection.readyState === 1) {
      console.log('✅ Already connected to MongoDB');
      return mongoose;
    }
    
    mongoose.set('strictQuery', true);
    
    // Connect with proper options
    await mongoose.connect(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    
    console.log('✅ Connected to MongoDB Atlas successfully');
    return mongoose;
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.log('🔧 Make sure your .env file has the correct MONGO_URI');
    console.log('🔧 Check your MongoDB Atlas network access settings');
    console.log('🔧 Verify your IP is whitelisted in MongoDB Atlas');
    console.log('🔧 Check if the database name is correct in the URI');
    return null;
  }
}


