// Populate MongoDB Collections with Real Data from CSV
import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Your connection string
import 'dotenv/config';
const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/kmrl';

// Define schemas based on your existing collections
const TrainSchema = new mongoose.Schema({
  Train_ID: String,
  trip_id: String,
  stop_sequence: Number,
  stop_id: String,
  arrival_time: String,
  departure_time: String,
  timepoint: Number,
  shape_dist_traveled: Number,
  direction_id: Number,
  shape_id: String,
  route_type: Number,
  stop_lat: Number,
  stop_lon: Number,
  created_at: { type: Date, default: Date.now }
});

const JobCardSchema = new mongoose.Schema({
  Train_ID: String,
  trip_id: String,
  stop_id: String,
  Job_card_Status: String,
  Maintenance_Status: String,
  created_at: { type: Date, default: Date.now }
});

const FitnessCertificateSchema = new mongoose.Schema({
  Train_ID: String,
  trip_id: String,
  stop_id: String,
  Fitness_Certificates: String,
  created_at: { type: Date, default: Date.now }
});

const BrandingSchema = new mongoose.Schema({
  Train_ID: String,
  trip_id: String,
  stop_id: String,
  Branding_Priorities: String,
  Branding_Schedule: String,
  created_at: { type: Date, default: Date.now }
});

const MileageLedgerSchema = new mongoose.Schema({
  Train_ID: String,
  trip_id: String,
  stop_id: String,
  Mileage_Balancing: Number,
  Mileage_km: Number,
  created_at: { type: Date, default: Date.now }
});

const CleaningSlotSchema = new mongoose.Schema({
  Train_ID: String,
  trip_id: String,
  stop_id: String,
  Cleaning_Schedule: String,
  created_at: { type: Date, default: Date.now }
});

const InductionLogSchema = new mongoose.Schema({
  Train_ID: String,
  trip_id: String,
  stop_id: String,
  created_at: { type: Date, default: Date.now }
});

const StablingGeometrySchema = new mongoose.Schema({
  Train_ID: String,
  trip_id: String,
  stop_id: String,
  stop_lat: Number,
  stop_lon: Number,
  shape_dist_traveled: Number,
  created_at: { type: Date, default: Date.now }
});

// Create models
const Train = mongoose.model('Train', TrainSchema, 'trains');
const JobCard = mongoose.model('JobCard', JobCardSchema, 'jobcards');
const FitnessCertificate = mongoose.model('FitnessCertificate', FitnessCertificateSchema, 'fitnesscertificates');
const Branding = mongoose.model('Branding', BrandingSchema, 'brandings');
const MileageLedger = mongoose.model('MileageLedger', MileageLedgerSchema, 'mileageledgers');
const CleaningSlot = mongoose.model('CleaningSlot', CleaningSlotSchema, 'cleaningslots');
const InductionLog = mongoose.model('InductionLog', InductionLogSchema, 'inductionlogs');
const StablingGeometry = mongoose.model('StablingGeometry', StablingGeometrySchema, 'stablinggeometries');

// ML aggregated collection (single-source view used by API when USE_MONGO_DATA=true)
const MLTrainSchema = new mongoose.Schema({
  train_id: { type: String, required: true, unique: true },
  trip_id: String,
  stop_sequence: Number,
  stop_id: String,
  arrival_time: String,
  departure_time: String,
  timepoint: Number,
  shape_dist_traveled: Number,
  direction_id: Number,
  shape_id: String,
  route_type: Number,
  stop_lat: Number,
  stop_lon: Number,
  fitness_status: String,
  job_card_status: String,
  branding_priority: String,
  maintenance_status: String,
  branding_schedule: String,
  mileage_balancing: Number,
  mileage_km: Number,
  cleaning_schedule: String,
  operational_readiness: Number,
  risk_factors: [String],
  recommendation: String,
  priority: String,
  confidence: Number,
}, { timestamps: true });
const MLTrain = mongoose.model('MLTrain', MLTrainSchema, 'ml_trains');

// Function to parse CSV data
function parseCSV(csvContent) {
  const lines = csvContent.split('\n');
  const headers = lines[0].split(',');
  const data = [];
  
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim()) {
      const values = lines[i].split(',');
      const row = {};
      headers.forEach((header, index) => {
        let value = values[index] || '';
        // Clean up the value
        value = value.trim().replace(/"/g, '');
        
        // Convert numeric fields
        if (['stop_sequence', 'timepoint', 'shape_dist_traveled', 'direction_id', 'route_type', 'stop_lat', 'stop_lon', 'Mileage Balancing', 'Mileage_km'].includes(header)) {
          row[header] = parseFloat(value) || 0;
        } else {
          row[header] = value;
        }
      });
      data.push(row);
    }
  }
  
  return data;
}

async function populateCollections() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(uri);
    console.log('✅ Connected to MongoDB Atlas!');
    
    // Read CSV file
    const csvPath = path.join(__dirname, '../ml-service/app/TargetOP_Updated.csv');
    console.log('📖 Reading CSV file...');
    const csvContent = fs.readFileSync(csvPath, 'utf8');
    const csvData = parseCSV(csvContent);
    console.log(`📊 Parsed ${csvData.length} records from CSV`);
    
    // Clear existing collections
    console.log('🗑️ Clearing existing collections...');
    await Promise.allSettled([
      Train.deleteMany({}),
      JobCard.deleteMany({}),
      FitnessCertificate.deleteMany({}),
      Branding.deleteMany({}),
      MileageLedger.deleteMany({}),
      CleaningSlot.deleteMany({}),
      InductionLog.deleteMany({}),
      StablingGeometry.deleteMany({}),
      MLTrain.deleteMany({})
    ]);
    
    // Prepare data for each collection
    const trainData = [];
    const jobCardData = [];
    const fitnessData = [];
    const brandingData = [];
    const mileageData = [];
    const cleaningData = [];
    const inductionData = [];
    const stablingData = [];
    
    csvData.forEach(row => {
      // Train data
      trainData.push({
        Train_ID: row.Train_ID,
        trip_id: row.trip_id,
        stop_sequence: row.stop_sequence,
        stop_id: row.stop_id,
        arrival_time: row.arrival_time,
        departure_time: row.departure_time,
        timepoint: row.timepoint,
        shape_dist_traveled: row.shape_dist_traveled,
        direction_id: row.direction_id,
        shape_id: row.shape_id,
        route_type: row.route_type,
        stop_lat: row.stop_lat,
        stop_lon: row.stop_lon
      });
      
      // Job Card data
      jobCardData.push({
        Train_ID: row.Train_ID,
        trip_id: row.trip_id,
        stop_id: row.stop_id,
        Job_card_Status: row['Job-card Status'],
        Maintenance_Status: row.Maintenance_Status
      });
      
      // Fitness Certificate data
      fitnessData.push({
        Train_ID: row.Train_ID,
        trip_id: row.trip_id,
        stop_id: row.stop_id,
        Fitness_Certificates: row['Fitness Certificates']
      });
      
      // Branding data
      brandingData.push({
        Train_ID: row.Train_ID,
        trip_id: row.trip_id,
        stop_id: row.stop_id,
        Branding_Priorities: row['Branding Priorities'],
        Branding_Schedule: row.Branding_Schedule
      });
      
      // Mileage data
      mileageData.push({
        Train_ID: row.Train_ID,
        trip_id: row.trip_id,
        stop_id: row.stop_id,
        Mileage_Balancing: row['Mileage Balancing'],
        Mileage_km: row.Mileage_km
      });
      
      // Cleaning data
      cleaningData.push({
        Train_ID: row.Train_ID,
        trip_id: row.trip_id,
        stop_id: row.stop_id,
        Cleaning_Schedule: row.Cleaning_Schedule
      });
      
      // Induction data
      inductionData.push({
        Train_ID: row.Train_ID,
        trip_id: row.trip_id,
        stop_id: row.stop_id
      });
      
      // Stabling Geometry data
      stablingData.push({
        Train_ID: row.Train_ID,
        trip_id: row.trip_id,
        stop_id: row.stop_id,
        stop_lat: row.stop_lat,
        stop_lon: row.stop_lon,
        shape_dist_traveled: row.shape_dist_traveled
      });
    });
    
    // Insert data into collections (skip inserting into 'trains' if unique index conflicts)
    console.log('💾 Inserting data into collections...');
    
    await Promise.all([
      // If your 'trains' collection has a unique index on trainsetId, skip or ensure mapping provides it.
      // Train.insertMany(trainData, { ordered: false }).catch(() => {}),
      JobCard.insertMany(jobCardData, { ordered: false }).catch(() => {}),
      FitnessCertificate.insertMany(fitnessData, { ordered: false }).catch(() => {}),
      Branding.insertMany(brandingData, { ordered: false }).catch(() => {}),
      MileageLedger.insertMany(mileageData, { ordered: false }).catch(() => {}),
      CleaningSlot.insertMany(cleaningData, { ordered: false }).catch(() => {}),
      InductionLog.insertMany(inductionData, { ordered: false }).catch(() => {}),
      StablingGeometry.insertMany(stablingData, { ordered: false }).catch(() => {})
    ]);

    // Build and insert aggregated ml_trains docs with readiness/recommendation
    function calculateOperationalReadiness(record) {
      let score = 0.0;
      const risk = [];
      if (record['Fitness Certificates'] === 'Valid') score += 0.4;
      else if (record['Fitness Certificates'] === 'Pending') { score += 0.2; risk.push('Fitness certificate pending'); }
      else { risk.push('Fitness certificate expired'); }

      if (record['Job-card Status'] === 'Active') score += 0.3;
      else if (record['Job-card Status'] === 'Inactive') { score += 0.15; risk.push('Job card inactive'); }
      else { risk.push('Job card suspended'); }

      if (record.Maintenance_Status === 'Closed') score += 0.2;
      else risk.push('Open maintenance issues');

      const mileage = parseFloat(record.Mileage_km) || 0;
      const mileageScore = Math.max(0, Math.min(1, 1 - (mileage - 15000) / 50000));
      score += mileageScore * 0.1;
      return { readiness: Math.min(1, Math.max(0, score)), risk };
    }

    function getRecommendation(readiness, risk) {
      if (readiness >= 0.8) return { action: 'induct', priority: 'high' };
      if (readiness >= 0.6) return { action: 'induct', priority: 'medium' };
      if (readiness >= 0.4) return { action: 'standby', priority: 'medium' };
      return { action: 'maintenance', priority: 'high' };
    }

    const mlDocs = trainData.map(row => {
      const { readiness, risk } = calculateOperationalReadiness({
        'Fitness Certificates': row.Fitness_Certificates || row['Fitness Certificates'],
        'Job-card Status': row.Job_card_Status || row['Job-card Status'],
        Maintenance_Status: row.Maintenance_Status,
        Mileage_km: row.Mileage_km,
      });
      const { action, priority } = getRecommendation(readiness, risk);
      return {
        train_id: row.Train_ID,
        trip_id: row.trip_id,
        stop_sequence: row.stop_sequence,
        stop_id: row.stop_id,
        arrival_time: row.arrival_time,
        departure_time: row.departure_time,
        timepoint: row.timepoint,
        shape_dist_traveled: row.shape_dist_traveled,
        direction_id: row.direction_id,
        shape_id: row.shape_id,
        route_type: row.route_type,
        stop_lat: row.stop_lat,
        stop_lon: row.stop_lon,
        fitness_status: row.Fitness_Certificates || row['Fitness Certificates'],
        job_card_status: row.Job_card_Status || row['Job-card Status'],
        branding_priority: row.Branding_Priorities || row['Branding Priorities'],
        maintenance_status: row.Maintenance_Status,
        branding_schedule: row.Branding_Schedule,
        mileage_balancing: row['Mileage Balancing'],
        mileage_km: row.Mileage_km,
        cleaning_schedule: row.Cleaning_Schedule,
        operational_readiness: readiness,
        risk_factors: risk,
        recommendation: action,
        priority,
        confidence: Math.max(60, Math.min(95, 85 - risk.length * 10)),
      };
    });

    await MLTrain.insertMany(mlDocs, { ordered: false }).catch(() => {});
    
    // Show statistics
    console.log('\n✅ Data insertion completed!');
    console.log('📊 Collection Statistics:');
    console.log(`  Trains: ${await Train.countDocuments()}`);
    console.log(`  Job Cards: ${await JobCard.countDocuments()}`);
    console.log(`  Fitness Certificates: ${await FitnessCertificate.countDocuments()}`);
    console.log(`  Brandings: ${await Branding.countDocuments()}`);
    console.log(`  Mileage Ledgers: ${await MileageLedger.countDocuments()}`);
    console.log(`  Cleaning Slots: ${await CleaningSlot.countDocuments()}`);
    console.log(`  Induction Logs: ${await InductionLog.countDocuments()}`);
    console.log(`  Stabling Geometries: ${await StablingGeometry.countDocuments()}`);
    
    // Show sample data
    console.log('\n📋 Sample Train Record:');
    const sampleTrain = await Train.findOne();
    console.log(JSON.stringify(sampleTrain, null, 2));
    
    await mongoose.disconnect();
    console.log('\n🎉 Database population completed successfully!');
    
  } catch (error) {
    console.error('❌ Error populating database:', error.message);
    console.error(error.stack);
  }
}

// Run the population script
populateCollections();
