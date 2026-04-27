/**
 * Simplified Train Controller
 * Uses rule-based engine and dynamic data service
 */

import { Request, Response } from 'express';
import { TrainStatusEngine, AlertEngine, TrainData } from './ruleEngine';
import { dataService } from './dataService';
import { Train } from '../models/Train';

export class TrainController {
  
  /**
   * Get all trains with current status
   */
  public async getAllTrains(req: Request, res: Response): Promise<void> {
    try {
      const trains = await dataService.getAllTrains();
      
      res.json({
        success: true,
        data: trains,
        total: trains.length,
        lastUpdate: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('Error fetching trains:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch trains',
        details: error instanceof Error ? error.message : String(error)
      });
    }
  }

  /**
   * Get train by ID
   */
  public async getTrainById(req: Request, res: Response): Promise<void> {
    try {
      const { trainId } = req.params;
      const train = await dataService.getTrainById(trainId);
      
      if (!train) {
        res.status(404).json({
          success: false,
          error: 'Train not found'
        });
        return;
      }
      
      res.json({
        success: true,
        data: train
      });
      
    } catch (error) {
      console.error('Error fetching train:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch train',
        details: error instanceof Error ? error.message : String(error)
      });
    }
  }

  /**
   * Determine train status using rule engine
   */
  public async determineStatus(req: Request, res: Response): Promise<void> {
    try {
      const { trainId } = req.params;
      const train = await dataService.getTrainById(trainId);
      
      if (!train) {
        res.status(404).json({
          success: false,
          error: 'Train not found'
        });
        return;
      }
      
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
      
      res.json({
        success: true,
        data: {
          trainId: train.trainsetId,
          trainsetNumber: train.trainsetId,
          currentStatus: 'service',
          recommendedStatus: statusResult.status,
          confidence: statusResult.confidence,
          reasoning: statusResult.reasoning,
          constraints: statusResult.constraints,
          operationalReadiness: statusResult.operationalReadiness
        }
      });
      
    } catch (error) {
      console.error('Error determining status:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to determine status',
        details: error instanceof Error ? error.message : String(error)
      });
    }
  }

  /**
   * Generate alerts for a train
   */
  public async generateAlerts(req: Request, res: Response): Promise<void> {
    try {
      const { trainId } = req.params;
      const train = await dataService.getTrainById(trainId);
      
      if (!train) {
        res.status(404).json({
          success: false,
          error: 'Train not found'
        });
        return;
      }
      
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
      
      // Generate alerts
      const alerts = AlertEngine.generateAlerts(trainData);
      
      // Count alerts by severity
      const criticalCount = alerts.filter(a => a.severity === 'critical').length;
      const highCount = alerts.filter(a => a.severity === 'high').length;
      const mediumCount = alerts.filter(a => a.severity === 'medium').length;
      const lowCount = alerts.filter(a => a.severity === 'low').length;
      
      res.json({
        success: true,
        data: {
          trainId: train.trainsetId,
          trainsetNumber: train.trainsetId,
          alerts: alerts,
          summary: {
            total: alerts.length,
            critical: criticalCount,
            high: highCount,
            medium: mediumCount,
            low: lowCount
          }
        }
      });
      
    } catch (error) {
      console.error('Error generating alerts:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to generate alerts',
        details: error instanceof Error ? error.message : String(error)
      });
    }
  }

  /**
   * Update train status
   */
  public async updateStatus(req: Request, res: Response): Promise<void> {
    try {
      const { trainId } = req.params;
      const { status, reason } = req.body;
      
      if (!['service', 'standby', 'maintenance'].includes(status)) {
        res.status(400).json({
          success: false,
          error: 'Invalid status. Must be service, standby, or maintenance'
        });
        return;
      }
      
      const train = await dataService.updateTrain(trainId, {
        status,
        updatedAt: new Date()
      });
      
      if (!train) {
        res.status(404).json({
          success: false,
          error: 'Train not found'
        });
        return;
      }
      
      res.json({
        success: true,
        data: {
          trainId: train.trainsetId,
          trainsetNumber: train.trainsetId,
          status: train.status,
          updatedAt: train.updatedAt,
          reason: reason || 'Status updated manually'
        }
      });
      
    } catch (error) {
      console.error('Error updating status:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update status',
        details: error instanceof Error ? error.message : String(error)
      });
    }
  }

  /**
   * Acknowledge alert
   */
  public async acknowledgeAlert(req: Request, res: Response): Promise<void> {
    try {
      const { trainId, alertId } = req.params;
      const train = await dataService.getTrainById(trainId);
      
      if (!train) {
        res.status(404).json({
          success: false,
          error: 'Train not found'
        });
        return;
      }
      
      res.json({
        success: true,
        data: {
          trainId: train.trainsetId,
          alertId: alertId,
          acknowledged: true,
          acknowledgedAt: new Date()
        }
      });
      
    } catch (error) {
      console.error('Error acknowledging alert:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to acknowledge alert',
        details: error instanceof Error ? error.message : String(error)
      });
    }
  }

  /**
   * Get train statistics
   */
  public async getStatistics(req: Request, res: Response): Promise<void> {
    try {
      const trains = await dataService.getAllTrains();
      
      const stats = {
        total: trains.length,
        service: trains.filter(t => t.status === 'service').length,
        standby: trains.filter(t => t.status === 'standby').length,
        maintenance: trains.filter(t => t.status === 'maintenance').length,
        fitnessStatus: {
          valid: trains.filter(t => t.fitnessStatus === 'valid').length,
          expiring: trains.filter(t => t.fitnessStatus === 'expiring').length,
          expired: trains.filter(t => t.fitnessStatus === 'expired').length
        },
        jobCardStatus: {
          closed: trains.filter(t => t.jobCardStatus === 'closed').length,
          open: trains.filter(t => t.jobCardStatus === 'open').length,
          critical: trains.filter(t => t.jobCardStatus === 'critical').length
        },
        alerts: {
          total: trains.reduce((sum, t) => sum + t.alerts.length, 0),
          critical: trains.reduce((sum, t) => sum + t.alerts.filter(a => a.severity === 'critical').length, 0),
          high: trains.reduce((sum, t) => sum + t.alerts.filter(a => a.severity === 'high').length, 0),
          medium: trains.reduce((sum, t) => sum + t.alerts.filter(a => a.severity === 'medium').length, 0),
          low: trains.reduce((sum, t) => sum + t.alerts.filter(a => a.severity === 'low').length, 0)
        },
        mileage: {
          min: Math.min(...trains.map(t => t.mileage)),
          max: Math.max(...trains.map(t => t.mileage)),
          avg: trains.reduce((sum, t) => sum + t.mileage, 0) / trains.length
        },
        readiness: {
          min: Math.min(...trains.map(t => t.operationalReadiness)),
          max: Math.max(...trains.map(t => t.operationalReadiness)),
          avg: trains.reduce((sum, t) => sum + t.operationalReadiness, 0) / trains.length
        }
      };
      
      res.json({
        success: true,
        data: stats,
        lastUpdate: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('Error fetching statistics:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch statistics',
        details: error instanceof Error ? error.message : String(error)
      });
    }
  }

  /**
   * Health check
   */
  public async healthCheck(req: Request, res: Response): Promise<void> {
    try {
      const dataSourceStatus = dataService.getDataSourceStatus();
      
      res.json({
        success: true,
        status: 'healthy',
        dataSources: dataSourceStatus,
        lastUpdate: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('Health check error:', error);
      res.status(500).json({
        success: false,
        status: 'unhealthy',
        error: error instanceof Error ? error.message : String(error)
      });
    }
  }
}

export const trainController = new TrainController();

