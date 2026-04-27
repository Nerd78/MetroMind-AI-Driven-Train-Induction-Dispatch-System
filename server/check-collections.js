// Check MongoDB Collections and Data
import mongoose from 'mongoose';

// Your connection string
import 'dotenv/config';
const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/kmrl';

async function checkCollections() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(uri);
    console.log('✅ Connected to MongoDB Atlas!');
    
    const db = mongoose.connection.db;
    
    // List all collections
    console.log('\n📋 Available Collections:');
    const collections = await db.listCollections().toArray();
    
    if (collections.length === 0) {
      console.log('❌ No collections found in the database');
      return;
    }
    
    collections.forEach((collection, index) => {
      console.log(`${index + 1}. ${collection.name}`);
    });
    
    // Check each collection for data
    for (const collection of collections) {
      console.log(`\n🔍 Checking collection: ${collection.name}`);
      
      const count = await db.collection(collection.name).countDocuments();
      console.log(`   Records: ${count}`);
      
      if (count > 0) {
        // Show sample document
        const sample = await db.collection(collection.name).findOne();
        console.log(`   Sample document keys: ${Object.keys(sample).join(', ')}`);
        
        // Show first few records
        const samples = await db.collection(collection.name).find().limit(3).toArray();
        console.log(`   Sample records:`);
        samples.forEach((record, index) => {
          console.log(`     Record ${index + 1}:`, JSON.stringify(record, null, 2));
        });
      }
    }
    
    await mongoose.disconnect();
    console.log('\n✅ Collection check completed!');
    
  } catch (error) {
    console.error('❌ Error checking collections:', error.message);
  }
}

// Run the check
checkCollections();
