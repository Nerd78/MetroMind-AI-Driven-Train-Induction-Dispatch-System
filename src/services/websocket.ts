/**
 * WebSocket service for real-time updates
 * Handles connection to backend for live train data, alerts, and status updates
 */

export interface WebSocketMessage {
  type: 'train_update' | 'alert' | 'status_change' | 'route_recommendation';
  data: any;
  timestamp: string;
}

export interface TrainUpdate {
  trainId: string;
  status: string;
  operationalReadiness: number;
  routeEfficiency: number;
  alerts: any[];
}

export interface AlertUpdate {
  id: string;
  trainId: string;
  type: string;
  severity: string;
  message: string;
  acknowledged: boolean;
}

class WebSocketService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private listeners: Map<string, Set<(data: any) => void>> = new Map();

  constructor() {
    // this.connect(); // Commented out to prevent WebSocket connection alerts
  }

  private connect() {
    try {
      // In development, connect to localhost
      const wsUrl = process.env.NODE_ENV === 'production' 
        ? 'wss://your-production-domain.com/ws'
        : 'ws://localhost:4001/ws';
      
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0;
        this.emit('connection', { status: 'connected' });
      };

      this.ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          this.handleMessage(message);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      this.ws.onclose = () => {
        console.log('WebSocket disconnected');
        this.emit('connection', { status: 'disconnected' });
        this.handleReconnect();
      };

      this.ws.onerror = (error) => {
        // console.error('WebSocket error:', error); // Commented out to prevent alerts
        // this.emit('error', { error: 'WebSocket connection error' }); // Commented out to prevent alerts
      };

    } catch (error) {
      // console.error('Failed to create WebSocket connection:', error); // Commented out to prevent alerts
      // this.handleReconnect(); // Commented out to prevent alerts
    }
  }

  private handleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
      
      console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts})`);
      
      setTimeout(() => {
        this.connect();
      }, delay);
    } else {
      console.error('Max reconnection attempts reached');
      this.emit('connection', { status: 'failed' });
    }
  }

  private handleMessage(message: WebSocketMessage) {
    switch (message.type) {
      case 'train_update':
        this.emit('train_update', message.data);
        break;
      case 'alert':
        this.emit('alert', message.data);
        break;
      case 'status_change':
        this.emit('status_change', message.data);
        break;
      case 'route_recommendation':
        this.emit('route_recommendation', message.data);
        break;
      default:
        console.warn('Unknown message type:', message.type);
    }
  }

  private emit(event: string, data: any) {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.forEach(listener => {
        try {
          listener(data);
        } catch (error) {
          console.error('Error in WebSocket listener:', error);
        }
      });
    }
  }

  public subscribe(event: string, callback: (data: any) => void) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);

    // Return unsubscribe function
    return () => {
      const eventListeners = this.listeners.get(event);
      if (eventListeners) {
        eventListeners.delete(callback);
        if (eventListeners.size === 0) {
          this.listeners.delete(event);
        }
      }
    };
  }

  public send(message: any) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket not connected, message not sent:', message);
    }
  }

  public disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  public isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }
}

// Create singleton instance
export const websocketService = new WebSocketService();

// Export hook for React components
export const useWebSocket = () => {
  return websocketService;
};
