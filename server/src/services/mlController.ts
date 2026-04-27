import { Request, Response } from 'express';
import { config } from '../loadEnv';

// Simplified proxy to ML service
const ML_SERVICE_URL = config.mlServiceUrl;

async function proxyToMLService(endpoint: string, options: RequestInit = {}) {
  try {
    const response = await fetch(`${ML_SERVICE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    });
    
    if (!response.ok) {
      throw new Error(`ML Service error: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error(`ML Service proxy error for ${endpoint}:`, error);
    throw error;
  }
}

// Simplified controller functions that proxy to ML service
export const mlController = {
  async healthCheck(req: Request, res: Response) {
    try {
      const result = await proxyToMLService('/health');
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  async getTrainData(req: Request, res: Response) {
    try {
      const result = await proxyToMLService('/data/trains');
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  async getRecommendations(req: Request, res: Response) {
    try {
      const result = await proxyToMLService('/recommendations');
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  async getAlerts(req: Request, res: Response) {
    try {
      const result = await proxyToMLService('/alerts');
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  async getDataStatistics(req: Request, res: Response) {
    try {
      const result = await proxyToMLService('/data/statistics');
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  async train(req: Request, res: Response) {
    try {
      const result = await proxyToMLService('/data/load', { method: 'GET' });
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  async predict(req: Request, res: Response) {
    try {
      const result = await proxyToMLService('/recommendations');
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  // Placeholder functions for compatibility
  async getTrainById(req: Request, res: Response) {
    res.status(501).json({ error: 'Not implemented in simplified version' });
  },

  async bulkUpdateTrains(req: Request, res: Response) {
    res.status(501).json({ error: 'Not implemented in simplified version' });
  },

  async importCsvToMongo(req: Request, res: Response) {
    res.status(501).json({ error: 'Not implemented in simplified version' });
  },

  async getRealTimeUpdates(req: Request, res: Response) {
    res.status(501).json({ error: 'Not implemented in simplified version' });
  },

  // New route optimization endpoints
  async getRouteRecommendations(req: Request, res: Response) {
    try {
      const result = await proxyToMLService('/route-optimization/recommend', {
        method: 'POST',
        body: JSON.stringify(req.body)
      });
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  async updateTrainStatus(req: Request, res: Response) {
    try {
      const result = await proxyToMLService('/train/status/update', {
        method: 'POST',
        body: JSON.stringify(req.body)
      });
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  async getModelMetrics(req: Request, res: Response) {
    try {
      const result = await proxyToMLService('/model/metrics');
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
};
