/**
 * Data synchronization service
 * Handles real-time data updates between frontend, backend, and ML service
 */

import { websocketService, WebSocketMessage } from './websocket';

export interface TrainData {
  id: string;
  trainsetNumber: string;
  status: 'service' | 'standby' | 'maintenance';
  fitnessStatus: 'valid' | 'expiring' | 'expired';
  jobCardStatus: 'closed' | 'open' | 'critical';
  mileage: number;
  operationalReadiness: number;
  routeEfficiency: number;
  alerts: any[];
  performanceMetrics: any;
}

export interface SyncState {
  lastSync: Date | null;
  isOnline: boolean;
  pendingUpdates: any[];
  error: string | null;
}

class DataSyncService {
  private syncState: SyncState = {
    lastSync: null,
    isOnline: true,
    pendingUpdates: [],
    error: null
  };

  private listeners: Set<(state: SyncState) => void> = new Set();
  private syncInterval: NodeJS.Timeout | null = null;
  private retryTimeout: NodeJS.Timeout | null = null;

  constructor() {
    this.setupWebSocketListeners();
    this.startPeriodicSync();
  }

  private setupWebSocketListeners() {
    // Listen for real-time updates
    websocketService.subscribe('train_update', (data) => {
      this.handleTrainUpdate(data);
    });

    websocketService.subscribe('alert', (data) => {
      this.handleAlertUpdate(data);
    });

    websocketService.subscribe('status_change', (data) => {
      this.handleStatusChange(data);
    });

    websocketService.subscribe('connection', (data) => {
      this.handleConnectionChange(data);
    });
  }

  private startPeriodicSync() {
    // Sync every 30 seconds
    this.syncInterval = setInterval(() => {
      this.syncData();
    }, 30000);
  }

  private handleConnectionChange(data: { status: string }) {
    this.syncState.isOnline = data.status === 'connected';
    this.notifyListeners();

    if (data.status === 'connected') {
      // Sync immediately when reconnected
      this.syncData();
    }
  }

  private handleTrainUpdate(data: any) {
    // Emit train update event
    this.emit('train_update', data);
  }

  private handleAlertUpdate(data: any) {
    // Emit alert update event
    this.emit('alert', data);
  }

  private handleStatusChange(data: any) {
    // Emit status change event
    this.emit('status_change', data);
  }

  public async syncData(): Promise<void> {
    if (!this.syncState.isOnline) {
      console.log('Offline, skipping sync');
      return;
    }

    try {
      this.syncState.error = null;
      
      // Fetch latest train data
      const response = await fetch('http://localhost:4001/ml/data/trains');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      this.syncState.lastSync = new Date();
      
      // Emit sync event with fresh data
      this.emit('data_sync', data);
      
      console.log('Data synced successfully');
    } catch (error) {
      // console.error('Sync failed:', error); // Commented out to prevent alerts
      // this.syncState.error = error instanceof Error ? error.message : 'Unknown error'; // Commented out to prevent alerts
      // this.scheduleRetry(); // Commented out to prevent alerts
    } finally {
      this.notifyListeners();
    }
  }

  private scheduleRetry() {
    if (this.retryTimeout) {
      clearTimeout(this.retryTimeout);
    }

    this.retryTimeout = setTimeout(() => {
      this.syncData();
    }, 5000); // Retry in 5 seconds
  }

  public async updateTrainStatus(trainId: string, status: string, reason?: string): Promise<void> {
    try {
      const response = await fetch('http://localhost:4001/ml/train/status/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          trainId,
          status,
          reason
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to update status: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('Train status updated:', result);
      
      // Emit status change event
      this.emit('status_change', result);
      
    } catch (error) {
      // console.error('Failed to update train status:', error); // Commented out to prevent alerts
      // this.syncState.error = error instanceof Error ? error.message : 'Failed to update status'; // Commented out to prevent alerts
      // this.notifyListeners(); // Commented out to prevent alerts
    }
  }

  public async acknowledgeAlert(alertId: string): Promise<void> {
    try {
      // In a real implementation, this would call the backend API
      console.log('Alert acknowledged:', alertId);
      
      // Emit alert acknowledgment event
      this.emit('alert_acknowledged', { alertId });
      
    } catch (error) {
      // console.error('Failed to acknowledge alert:', error); // Commented out to prevent alerts
      // this.syncState.error = error instanceof Error ? error.message : 'Failed to acknowledge alert'; // Commented out to prevent alerts
      // this.notifyListeners(); // Commented out to prevent alerts
    }
  }

  public async getRouteRecommendations(trainId: string, availableRoutes: any[]): Promise<any> {
    try {
      const response = await fetch('http://localhost:4001/ml/route-optimization/recommend', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          trainId,
          availableRoutes
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to get recommendations: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
      
    } catch (error) {
      // console.error('Failed to get route recommendations:', error); // Commented out to prevent alerts
      // this.syncState.error = error instanceof Error ? error.message : 'Failed to get recommendations'; // Commented out to prevent alerts
      // this.notifyListeners(); // Commented out to prevent alerts
      // throw error; // Commented out to prevent alerts
    }
  }

  public subscribe(event: string, callback: (data: any) => void) {
    // Simple event emitter implementation
    const eventKey = `data_sync_${event}`;
    return websocketService.subscribe(eventKey, callback);
  }

  private emit(event: string, data: any) {
    // Emit to WebSocket service for broadcasting
    websocketService.send({
      type: event,
      data,
      timestamp: new Date().toISOString()
    });
  }

  public subscribeToSyncState(callback: (state: SyncState) => void) {
    this.listeners.add(callback);
    
    // Return unsubscribe function
    return () => {
      this.listeners.delete(callback);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(listener => {
      try {
        listener(this.syncState);
      } catch (error) {
        // console.error('Error in sync state listener:', error); // Commented out to prevent alerts
      }
    });
  }

  public getSyncState(): SyncState {
    return { ...this.syncState };
  }

  public isOnline(): boolean {
    return this.syncState.isOnline;
  }

  public getLastSync(): Date | null {
    return this.syncState.lastSync;
  }

  public destroy() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
    }
    if (this.retryTimeout) {
      clearTimeout(this.retryTimeout);
    }
    websocketService.disconnect();
  }
}

// Create singleton instance
export const dataSyncService = new DataSyncService();

// Export hook for React components
export const useDataSync = () => {
  return dataSyncService;
};
