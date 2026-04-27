/**
 * WebSocket server for real-time updates
 * Handles live train data, alerts, and status updates
 */

import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';

interface WebSocketMessage {
  type: 'train_update' | 'alert' | 'status_change' | 'route_recommendation';
  data: any;
  timestamp: string;
}

class WebSocketService {
  private wss: WebSocketServer | null = null;
  private clients: Set<WebSocket> = new Set();
  private heartbeatInterval: NodeJS.Timeout | null = null;

  constructor(server: Server) {
    this.initialize(server);
  }

  private initialize(server: Server) {
    this.wss = new WebSocketServer({ server, path: '/ws' });

    this.wss.on('connection', (ws: WebSocket) => {
      console.log('New WebSocket client connected');
      this.clients.add(ws);

      // Send welcome message
      ws.send(JSON.stringify({
        type: 'connection',
        data: { status: 'connected', message: 'Welcome to KMRL Train Management System' },
        timestamp: new Date().toISOString()
      }));

      // Handle incoming messages
      ws.on('message', (data: Buffer) => {
        try {
          const message = JSON.parse(data.toString());
          this.handleMessage(ws, message);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
          ws.send(JSON.stringify({
            type: 'error',
            data: { message: 'Invalid message format' },
            timestamp: new Date().toISOString()
          }));
        }
      });

      // Handle client disconnect
      ws.on('close', () => {
        console.log('WebSocket client disconnected');
        this.clients.delete(ws);
      });

      // Handle errors
      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
        this.clients.delete(ws);
      });
    });

    // Start heartbeat to keep connections alive
    this.startHeartbeat();
  }

  private handleMessage(ws: WebSocket, message: any) {
    switch (message.type) {
      case 'ping':
        ws.send(JSON.stringify({
          type: 'pong',
          data: { timestamp: new Date().toISOString() },
          timestamp: new Date().toISOString()
        }));
        break;
      
      case 'subscribe':
        // Handle subscription requests
        console.log('Client subscribed to:', message.data);
        break;
      
      default:
        console.log('Unknown message type:', message.type);
    }
  }

  private startHeartbeat() {
    this.heartbeatInterval = setInterval(() => {
      this.broadcast({
        type: 'heartbeat',
        data: { timestamp: new Date().toISOString() },
        timestamp: new Date().toISOString()
      });
    }, 30000); // Send heartbeat every 30 seconds
  }

  public broadcast(message: WebSocketMessage) {
    const messageStr = JSON.stringify(message);
    this.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        try {
          client.send(messageStr);
        } catch (error) {
          console.error('Error sending message to client:', error);
          this.clients.delete(client);
        }
      }
    });
  }

  public broadcastToClient(clientId: string, message: WebSocketMessage) {
    // In a real implementation, you'd track client IDs
    // For now, broadcast to all clients
    this.broadcast(message);
  }

  public async broadcastTrainUpdate(trainId: string, update: any) {
    this.broadcast({
      type: 'train_update',
      data: {
        trainId,
        ...update,
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    });
  }

  public async broadcastAlert(alert: any) {
    this.broadcast({
      type: 'alert',
      data: {
        ...alert,
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    });
  }

  public async broadcastStatusChange(trainId: string, oldStatus: string, newStatus: string) {
    this.broadcast({
      type: 'status_change',
      data: {
        trainId,
        oldStatus,
        newStatus,
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    });
  }

  public async broadcastRouteRecommendation(trainId: string, recommendations: any) {
    this.broadcast({
      type: 'route_recommendation',
      data: {
        trainId,
        recommendations,
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    });
  }

  public getConnectedClients(): number {
    return this.clients.size;
  }

  public isConnected(): boolean {
    return this.clients.size > 0;
  }

  public destroy() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
    }
    
    this.clients.forEach(client => {
      client.close();
    });
    this.clients.clear();
    
    if (this.wss) {
      this.wss.close();
    }
  }
}

// Global WebSocket service instance
let wsService: WebSocketService | null = null;

export const initializeWebSocket = (server: Server): WebSocketService => {
  if (!wsService) {
    wsService = new WebSocketService(server);
  }
  return wsService;
};

export const getWebSocketService = (): WebSocketService | null => {
  return wsService;
};

export { WebSocketService };
