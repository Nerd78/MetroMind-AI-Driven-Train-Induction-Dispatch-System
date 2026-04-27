/**
 * Simplified Train Routes
 * Clean, focused API endpoints for train induction planning
 */

import { Router } from 'express';
import { trainController } from '../services/trainController';

export const trainRouter = Router();

// Core train endpoints
trainRouter.get('/', trainController.getAllTrains);
trainRouter.get('/:trainId', trainController.getTrainById);
trainRouter.get('/:trainId/status', trainController.determineStatus);
trainRouter.get('/:trainId/alerts', trainController.generateAlerts);
trainRouter.put('/:trainId/status', trainController.updateStatus);
trainRouter.put('/:trainId/alerts/:alertId/acknowledge', trainController.acknowledgeAlert);

// Statistics and health
trainRouter.get('/stats/summary', trainController.getStatistics);
trainRouter.get('/health/status', trainController.healthCheck);

