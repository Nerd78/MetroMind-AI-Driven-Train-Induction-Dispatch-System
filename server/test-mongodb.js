// Simple MongoDB connection test
import mongoose from 'mongoose';

// Your connection string
import 'dotenv/config';
const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/kmrl';

async function testConnection() {
  try {
    console.log('🔗 Testing MongoDB connection...');
    console.log('📍 URI:', uri.replace(/\/\/.*@/, '//***:***@'));
    
    await mongoose.connect(uri);
    console.log('✅ Successfully connected to MongoDB Atlas!');
    
    // Test a simple operation
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    console.log('📊 Available collections:', collections.map(c => c.name));
    
    await mongoose.disconnect();
    console.log('✅ Connection test completed successfully!');
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    console.log('\n🔧 Troubleshooting steps:');
    console.log('1. Check if your IP is whitelisted in MongoDB Atlas');
    console.log('2. Verify the username and password are correct');
    console.log('3. Make sure the cluster is running');
    console.log('4. Check if the database name is correct');
  }
}

testConnection();
