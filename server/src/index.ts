import './loadEnv';
import http from 'http';
import { app } from './app';
import { connectToDatabase } from './lib/mongoose';
import { initializeWebSocket } from './websocket';

const port = process.env.PORT ? Number(process.env.PORT) : 4000;

async function start() {
  await connectToDatabase();
  const server = http.createServer(app);
  
  // Initialize WebSocket service
  const wsService = initializeWebSocket(server);
  
  server.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`🚀 API listening on http://localhost:${port}`);
    console.log(`📊 ML endpoints available at http://localhost:${port}/ml`);
    console.log(`🔌 WebSocket server available at ws://localhost:${port}/ws`);
  });
}

start().catch((error) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start server', error);
  process.exit(1);
});


