import { Router } from 'express';
import { mlController } from '../services/mlController';
import { mlModelBatch } from '../services/mlController';
import { modelController } from '../services/modelController';

export const mlRouter = Router();

// Core ML endpoints
mlRouter.post('/train', mlController.train);
mlRouter.post('/predict', mlController.predict);

// Data retrieval endpoints with enhanced filtering and pagination
mlRouter.get('/data/trains', mlController.getTrainData);
mlRouter.get('/data/trains/:trainId', mlController.getTrainById);

// Bulk operations
mlRouter.post('/data/trains/bulk-update', mlController.bulkUpdateTrains);
mlRouter.post('/data/trains/import-csv', mlController.importCsvToMongo);

// Analytics and statistics
mlRouter.get('/data/statistics', mlController.getDataStatistics);
mlRouter.get('/data/real-time-updates', mlController.getRealTimeUpdates);

// Recommendations and health
mlRouter.get('/recommendations', mlController.getRecommendations);
mlRouter.get('/alerts', mlController.getAlerts);
mlRouter.get('/health', mlController.healthCheck);

// Model proxy routes
mlRouter.post('/model/train', modelController.trainModel);
mlRouter.post('/model/predict', modelController.predictModel);
mlRouter.get('/model/status', modelController.modelStatus);

// Route optimization endpoints
mlRouter.post('/route-optimization/recommend', mlController.getRouteRecommendations);
mlRouter.post('/train/status/update', mlController.updateTrainStatus);

// Model metrics
mlRouter.get('/model/metrics', mlController.getModelMetrics);
