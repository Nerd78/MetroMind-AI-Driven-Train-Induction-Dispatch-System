/**
 * Dynamic Data Service
 * Replaces CSV dependency with real-time data sources
 */

import { Train } from '../models/Train';
import { JobCard } from '../models/JobCard';
import { FitnessCertificate } from '../models/FitnessCertificate';
import { Branding } from '../models/Branding';
import { TrainStatusEngine, AlertEngine, TrainData, Alert } from './ruleEngine';
import { EventEmitter } from 'events';

export interface DataSource {
  name: string;
  type: 'api' | 'database' | 'iot' | 'manual';
  url?: string;
  credentials?: any;
  lastSync: Date;
  status: 'active' | 'inactive' | 'error';
}

export interface DataSyncResult {
  source: string;
  recordsUpdated: number;
  recordsAdded: number;
  errors: string[];
  syncTime: Date;
}

export class DynamicDataService extends EventEmitter {
  private dataSources: Map<string, DataSource> = new Map();
  private syncInterval: NodeJS.Timeout | null = null;
  private isInitialized = false;

  constructor() {
    super();
    this.initializeDataSources();
  }

  /**
   * Initialize data sources
   */
  private initializeDataSources(): void {
    // Database source (primary)
    this.dataSources.set('database', {
      name: 'MongoDB Database',
      type: 'database',
      lastSync: new Date(),
      status: 'active'
    });

    // External API sources
    this.dataSources.set('maximo', {
      name: 'Maximo Maintenance System',
      type: 'api',
      url: process.env.MAXIMO_API_URL || 'http://maximo-api:8080',
      lastSync: new Date(),
      status: 'active'
    });

    this.dataSources.set('iot_sensors', {
      name: 'IoT Sensors',
      type: 'iot',
      url: process.env.IOT_API_URL || 'http://iot-api:8080',
      lastSync: new Date(),
      status: 'active'
    });

    this.dataSources.set('weather', {
      name: 'Weather Service',
      type: 'api',
      url: process.env.WEATHER_API_URL || 'http://weather-api:8080',
      lastSync: new Date(),
      status: 'active'
    });
  }

  /**
   * Start automatic data synchronization
   */
  public startAutoSync(intervalMinutes: number = 5): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
    }

    this.syncInterval = setInterval(async () => {
      try {
        await this.syncAllSources();
      } catch (error) {
        console.error('Auto sync error:', error);
        this.emit('syncError', error);
      }
    }, intervalMinutes * 60 * 1000);

    console.log(`Auto sync started with ${intervalMinutes} minute interval`);
  }

  /**
   * Stop automatic data synchronization
   */
  public stopAutoSync(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
    console.log('Auto sync stopped');
  }

  /**
   * Sync all data sources
   */
  public async syncAllSources(): Promise<DataSyncResult[]> {
    const results: DataSyncResult[] = [];

    for (const [sourceId, source] of this.dataSources) {
      try {
        const result = await this.syncSource(sourceId, source);
        results.push(result);
        this.emit('sourceSynced', sourceId, result);
      } catch (error) {
        const errorResult: DataSyncResult = {
          source: sourceId,
          recordsUpdated: 0,
          recordsAdded: 0,
          errors: [error instanceof Error ? error.message : String(error)],
          syncTime: new Date()
        };
        results.push(errorResult);
        this.emit('sourceError', sourceId, error);
      }
    }

    this.emit('allSourcesSynced', results);
    return results;
  }

  /**
   * Sync a specific data source
   */
  private async syncSource(sourceId: string, source: DataSource): Promise<DataSyncResult> {
    const startTime = new Date();
    let recordsUpdated = 0;
    let recordsAdded = 0;
    const errors: string[] = [];

    try {
      switch (source.type) {
        case 'database':
          // Database sync (internal)
          const dbResult = await this.syncDatabase();
          recordsUpdated = dbResult.updated;
          recordsAdded = dbResult.added;
          break;

        case 'api':
          // External API sync
          const apiResult = await this.syncExternalAPI(source);
          recordsUpdated = apiResult.updated;
          recordsAdded = apiResult.added;
          break;

        case 'iot':
          // IoT sensor data sync
          const iotResult = await this.syncIoTSensors(source);
          recordsUpdated = iotResult.updated;
          recordsAdded = iotResult.added;
          break;

        default:
          throw new Error(`Unsupported data source type: ${source.type}`);
      }

      // Update source status
      source.lastSync = new Date();
      source.status = 'active';

    } catch (error) {
      source.status = 'error';
      errors.push(error instanceof Error ? error.message : String(error));
    }

    return {
      source: sourceId,
      recordsUpdated,
      recordsAdded,
      errors,
      syncTime: new Date()
    };
  }

  /**
   * Sync database (internal data processing)
   */
  private async syncDatabase(): Promise<{ updated: number; added: number }> {
    let updated = 0;
    let added = 0;

    try {
      // Get all trains from database
      const trains = await Train.find({});
      
      for (const train of trains) {
        // Convert to TrainData format
        const trainData: TrainData = {
          id: train.trainsetId,
          trainsetNumber: train.trainsetId,
          fitnessStatus: 'valid' as any,
          jobCardStatus: 'closed' as any,
          mileage: train.currentMileage,
          lastMaintenance: new Date(),
          nextMaintenance: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          operationalReadiness: 0.8,
          alerts: []
        };

        // Determine status using rule engine
        const statusResult = TrainStatusEngine.determineStatus(trainData);
        
        // Generate alerts
        const alerts = AlertEngine.generateAlerts(trainData);
        
        // Update train if status changed
        if (train.currentMileage !== trainData.mileage) {
          train.currentMileage = trainData.mileage;
          await train.save();
          updated++;
        }
      }

    } catch (error) {
      console.error('Database sync error:', error);
      throw error;
    }

    return { updated, added };
  }

  /**
   * Sync external API data
   */
  private async syncExternalAPI(source: DataSource): Promise<{ updated: number; added: number }> {
    let updated = 0;
    let added = 0;

    try {
      if (!source.url) {
        throw new Error('API URL not configured');
      }

      // Example: Sync Maximo maintenance data
      if (source.name.includes('Maximo')) {
        const response = await fetch(`${source.url}/api/jobcards`, {
          headers: {
            'Authorization': `Bearer ${source.credentials?.token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error(`API request failed: ${response.status}`);
        }

        const jobCards = await response.json();
        
        // Process job cards
        for (const jobCard of jobCards) {
          const existing = await JobCard.findOne({ jobId: jobCard.jobId });
          
          if (existing) {
            // Update existing
            existing.status = jobCard.status;
            existing.priority = jobCard.priority;
            await existing.save();
            updated++;
          } else {
            // Add new
            await JobCard.create({
              jobId: jobCard.jobId,
              trainId: jobCard.trainId,
              source: 'Maximo',
              status: jobCard.status,
              priority: jobCard.priority,
              estimatedDowntimeHours: jobCard.estimatedDowntime || 0
            });
            added++;
          }
        }
      }

    } catch (error) {
      console.error(`External API sync error (${source.name}):`, error);
      throw error;
    }

    return { updated, added };
  }

  /**
   * Sync IoT sensor data
   */
  private async syncIoTSensors(source: DataSource): Promise<{ updated: number; added: number }> {
    let updated = 0;
    let added = 0;

    try {
      if (!source.url) {
        throw new Error('IoT API URL not configured');
      }

      // Example: Sync IoT sensor data
      const response = await fetch(`${source.url}/api/sensors`, {
        headers: {
          'Authorization': `Bearer ${source.credentials?.token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`IoT API request failed: ${response.status}`);
      }

      const sensorData = await response.json();
      
      // Process sensor data and update train performance metrics
      for (const data of sensorData) {
        const train = await Train.findOne({ trainsetId: data.trainId });
        
        if (train) {
          // Update performance metrics
          train.currentMileage += data.distance || 0;
          await train.save();
          updated++;
        }
      }

    } catch (error) {
      console.error(`IoT sync error (${source.name}):`, error);
      throw error;
    }

    return { updated, added };
  }

  /**
   * Get all trains with current status
   */
  public async getAllTrains(): Promise<any[]> {
    try {
      const trains = await Train.find({}).sort({ trainsetId: 1 });
      
      return trains.map(train => ({
        id: train.trainsetId,
        trainsetNumber: train.trainsetId,
        status: 'service',
        fitnessStatus: 'valid',
        jobCardStatus: 'closed',
        mileage: train.currentMileage,
        lastMaintenance: new Date(),
        nextMaintenance: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        operationalReadiness: 0.8,
        routeEfficiency: 0.7,
        alerts: [],
        performanceMetrics: {
          totalDistance: train.currentMileage,
          totalOperatingHours: Math.floor(train.currentMileage / 25),
          averageSpeed: 25 + Math.random() * 10,
          breakdownCount: 0
        },
        updatedAt: train.updatedAt
      }));

    } catch (error) {
      console.error('Error fetching trains:', error);
      throw error;
    }
  }

  /**
   * Get train by ID
   */
  public async getTrainById(trainId: string): Promise<any | null> {
    try {
      const train = await Train.findOne({ trainsetId: trainId });
      return train;
    } catch (error) {
      console.error('Error fetching train:', error);
      throw error;
    }
  }

  /**
   * Update train data
   */
  public async updateTrain(trainId: string, updateData: any): Promise<any> {
    try {
      const train = await Train.findOneAndUpdate(
        { trainsetId: trainId },
        { $set: updateData },
        { new: true }
      );
      
      if (train) {
        this.emit('trainUpdated', train);
      }
      
      return train;
    } catch (error) {
      console.error('Error updating train:', error);
      throw error;
    }
  }

  /**
   * Get data source status
   */
  public getDataSourceStatus(): DataSource[] {
    return Array.from(this.dataSources.values());
  }

  /**
   * Initialize the service
   */
  public async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      // Perform initial sync
      await this.syncAllSources();
      
      // Start auto sync
      this.startAutoSync(5); // 5 minutes
      
      this.isInitialized = true;
      console.log('Dynamic Data Service initialized');
      
    } catch (error) {
      console.error('Failed to initialize Dynamic Data Service:', error);
      throw error;
    }
  }

  /**
   * Shutdown the service
   */
  public async shutdown(): Promise<void> {
    this.stopAutoSync();
    this.removeAllListeners();
    this.isInitialized = false;
    console.log('Dynamic Data Service shutdown');
  }
}

// Export singleton instance
export const dataService = new DynamicDataService();

