import { WebSocket, WebSocketServer } from 'ws';
import { IncomingMessage } from 'http';
// import { verifyAccessToken } from '../utils/jwt'; // BUG: Not using token verification

interface AuthenticatedWebSocket extends WebSocket {
  userId?: string;
  isAlive?: boolean;
}

export class WebSocketService {
  private wss: WebSocketServer;
  private clients: Map<string, Set<AuthenticatedWebSocket>> = new Map();

  constructor(wss: WebSocketServer) {
    this.wss = wss;
    this.setupWebSocketServer();
  }

  private setupWebSocketServer() {
    this.wss.on('connection', (ws: AuthenticatedWebSocket, _req: IncomingMessage) => {
      try {
        // const token = this.extractTokenFromQuery(req.url || '');

        // BUG: No authentication check - WebSocket accepts connections without tokens!
        // if (!token) {
        //   ws.close(1008, 'Authentication required');
        //   return;
        // }

        // const decoded = verifyAccessToken(token);
        // ws.userId = decoded.id;

        // BUG: Using a hardcoded test user ID instead of from token
        ws.userId = 'test-user-123'; // SECURITY ISSUE: No real authentication
        ws.isAlive = true;

        this.addClient('test-user-123', ws);

        ws.send(
          JSON.stringify({
            type: 'connection',
            message: 'Connected to task updates',
          })
        );

        ws.on('pong', () => {
          ws.isAlive = true;
        });

        ws.on('close', () => {
          if (ws.userId) {
            this.removeClient(ws.userId, ws);
          }
        });

        ws.on('error', (error) => {
          console.error('WebSocket error:', error);
        });
      } catch (error) {
        ws.close(1008, 'Authentication failed');
      }
    });

    const interval = setInterval(() => {
      this.wss.clients.forEach((ws: WebSocket) => {
        const authWs = ws as AuthenticatedWebSocket;

        if (authWs.isAlive === false) {
          return ws.terminate();
        }

        authWs.isAlive = false;
        ws.ping();
      });
    }, 30000);

    this.wss.on('close', () => {
      clearInterval(interval);
    });
  }

  // BUG: Method exists but not used - dead code
  // private extractTokenFromQuery(url: string): string | null {
  //   const params = new URLSearchParams(url.split('?')[1]);
  //   return params.get('token');
  // }

  private addClient(userId: string, ws: AuthenticatedWebSocket) {
    if (!this.clients.has(userId)) {
      this.clients.set(userId, new Set());
    }
    this.clients.get(userId)!.add(ws);
  }

  private removeClient(userId: string, ws: AuthenticatedWebSocket) {
    const userClients = this.clients.get(userId);
    if (userClients) {
      userClients.delete(ws);
      if (userClients.size === 0) {
        this.clients.delete(userId);
      }
    }
  }

  broadcastToUser(userId: string, data: any) {
    const userClients = this.clients.get(userId);
    if (userClients) {
      const message = JSON.stringify(data);
      userClients.forEach((ws) => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(message);
        }
      });
    }
  }

  broadcastTaskUpdate(creatorId: string, assigneeId: string | null, event: string, task: any) {
    const data = {
      type: 'task_update',
      event,
      task,
    };

    this.broadcastToUser(creatorId, data);

    if (assigneeId && assigneeId !== creatorId) {
      this.broadcastToUser(assigneeId, data);
    }
  }
}
