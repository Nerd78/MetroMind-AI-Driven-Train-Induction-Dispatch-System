// MongoDB Population Script for Train Flow Logic
import mongoose from 'mongoose';

// Your connection string
import 'dotenv/config';
const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/kmrl';

// Define the schema based on your features
const trainDataSchema = new mongoose.Schema({
  // Categorical Features
  Train_ID: { type: String, required: true },
  trip_id: { type: String, required: true },
  stop_id: { type: String, required: true },
  shape_id: { type: String, required: true },
  Branding_Priorities: { type: String, required: true },
  Branding_Schedule: { type: String, required: true },
  Cleaning_Schedule: { type: String, required: true },
  
  // Numerical Features
  stop_sequence: { type: Number, required: true },
  timepoint: { type: Number, required: true },
  shape_dist_traveled: { type: Number, required: true },
  direction_id: { type: Number, required: true },
  route_type: { type: Number, required: true },
  stop_lat: { type: Number, required: true },
  stop_lon: { type: Number, required: true },
  Mileage_Balancing: { type: Number, required: true },
  Mileage_km: { type: Number, required: true },
  
  // Additional metadata
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

const TrainData = mongoose.model('TrainData', trainDataSchema);

// Sample data generation
function generateSampleData(count = 100) {
  const sampleData = [];
  
  const trainIds = ['T001', 'T002', 'T003', 'T004', 'T005'];
  const tripIds = ['TRIP001', 'TRIP002', 'TRIP003', 'TRIP004', 'TRIP005'];
  const stopIds = ['STOP001', 'STOP002', 'STOP003', 'STOP004', 'STOP005'];
  const shapeIds = ['SHAPE001', 'SHAPE002', 'SHAPE003', 'SHAPE004', 'SHAPE005'];
  const brandingPriorities = ['High', 'Medium', 'Low', 'Critical'];
  const brandingSchedules = ['Morning', 'Afternoon', 'Evening', 'Night'];
  const cleaningSchedules = ['Daily', 'Weekly', 'Bi-weekly', 'Monthly'];
  
  for (let i = 0; i < count; i++) {
    sampleData.push({
      Train_ID: trainIds[Math.floor(Math.random() * trainIds.length)],
      trip_id: tripIds[Math.floor(Math.random() * tripIds.length)],
      stop_id: stopIds[Math.floor(Math.random() * stopIds.length)],
      shape_id: shapeIds[Math.floor(Math.random() * shapeIds.length)],
      Branding_Priorities: brandingPriorities[Math.floor(Math.random() * brandingPriorities.length)],
      Branding_Schedule: brandingSchedules[Math.floor(Math.random() * brandingSchedules.length)],
      Cleaning_Schedule: cleaningSchedules[Math.floor(Math.random() * cleaningSchedules.length)],
      
      stop_sequence: Math.floor(Math.random() * 50) + 1,
      timepoint: Math.floor(Math.random() * 2),
      shape_dist_traveled: Math.random() * 1000,
      direction_id: Math.floor(Math.random() * 2),
      route_type: Math.floor(Math.random() * 5) + 1,
      stop_lat: 8.0 + Math.random() * 2, // Kerala coordinates range
      stop_lon: 76.0 + Math.random() * 2,
      Mileage_Balancing: Math.random() * 100,
      Mileage_km: Math.random() * 500
    });
  }
  
  return sampleData;
}

async function populateDatabase() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(uri);
    console.log('✅ Connected to MongoDB Atlas!');
    
    // Clear existing data
    console.log('🗑️ Clearing existing TrainData collection...');
    await TrainData.deleteMany({});
    
    // Generate and insert sample data
    console.log('📊 Generating sample data...');
    const sampleData = generateSampleData(1000); // Generate 1000 records
    
    console.log('💾 Inserting data into MongoDB...');
    await TrainData.insertMany(sampleData);
    
    // Verify the data
    const count = await TrainData.countDocuments();
    console.log(`✅ Successfully inserted ${count} records!`);
    
    // Show sample records
    const sampleRecords = await TrainData.find().limit(3);
    console.log('\n📋 Sample records:');
    sampleRecords.forEach((record, index) => {
      console.log(`\nRecord ${index + 1}:`);
      console.log(`  Train_ID: ${record.Train_ID}`);
      console.log(`  trip_id: ${record.trip_id}`);
      console.log(`  stop_id: ${record.stop_id}`);
      console.log(`  Branding_Priorities: ${record.Branding_Priorities}`);
      console.log(`  stop_sequence: ${record.stop_sequence}`);
      console.log(`  stop_lat: ${record.stop_lat}`);
      console.log(`  Mileage_km: ${record.Mileage_km}`);
    });
    
    // Show collection stats
    const stats = await TrainData.aggregate([
      {
        $group: {
          _id: null,
          totalRecords: { $sum: 1 },
          avgMileage: { $avg: '$Mileage_km' },
          avgStopSequence: { $avg: '$stop_sequence' }
        }
      }
    ]);
    
    console.log('\n📈 Collection Statistics:');
    console.log(`  Total Records: ${stats[0].totalRecords}`);
    console.log(`  Average Mileage: ${stats[0].avgMileage.toFixed(2)} km`);
    console.log(`  Average Stop Sequence: ${stats[0].avgStopSequence.toFixed(2)}`);
    
    await mongoose.disconnect();
    console.log('\n✅ Database population completed successfully!');
    
  } catch (error) {
    console.error('❌ Error populating database:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Check your MongoDB Atlas connection');
    console.log('2. Verify your IP is whitelisted');
    console.log('3. Check your credentials');
  }
}

// Run the population script
populateDatabase();
