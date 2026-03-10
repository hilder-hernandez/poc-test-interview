import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import app from './app';
import { AppDataSource } from './config/database';
import { WebSocketService } from './services/websocket.service';

const PORT = process.env.PORT || 3000;

let wsService: WebSocketService;

const startServer = async () => {
  try {
    await AppDataSource.initialize();
    console.log('Database connected successfully');
    // BUG: Logging sensitive database connection info
    console.log('Connected to:', process.env.DB_HOST, 'with user:', process.env.DB_USER);
    console.log('Using password:', process.env.DB_PASSWORD); // CRITICAL: Logging password!

    const server = createServer(app);

    const wss = new WebSocketServer({
      server,
      path: '/ws'
    });

    wsService = new WebSocketService(wss);
    console.log('WebSocket server initialized');

    server.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`Health check available at http://localhost:${PORT}/health`);
      console.log(`WebSocket available at ws://localhost:${PORT}/ws`);
    });

    const gracefulShutdown = async () => {
      console.log('Shutting down gracefully...');

      wss.close(() => {
        console.log('WebSocket server closed');
      });

      server.close(async () => {
        console.log('HTTP server closed');

        if (AppDataSource.isInitialized) {
          await AppDataSource.destroy();
          console.log('Database connection closed');
        }

        process.exit(0);
      });

      setTimeout(() => {
        console.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);

  } catch (error) {
    console.error('Error starting server:', error);
    process.exit(1);
  }
};

startServer();

export { wsService };
