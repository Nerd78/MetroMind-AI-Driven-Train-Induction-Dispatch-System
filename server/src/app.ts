import express from 'express';
import 'express-async-errors';
import cors from 'cors';
import pinoHttp from 'pino-http';
import morgan from 'morgan';
import { createServer } from 'http';
import { errorHandler } from './middleware/error';
import { authStub } from './middleware/auth';
import { ingestRouter } from './routes/ingest';
import { scheduleRouter } from './routes/schedule';
import { reportsRouter } from './routes/reports';
import { mlRouter } from './routes/ml';
import { nlpRouter } from './routes/nlp';
import { devRouter } from './routes/dev';
import { initializeWebSocket, getWebSocketService } from './websocket';

export const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(pinoHttp());
app.use(morgan('tiny'));

app.get('/', (_req, res) => {
  res.json({ 
    message: 'KMRL Train Planner API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      ingest: '/ingest',
      schedule: '/schedule',
      reports: '/reports',
      ml: '/ml',
      nlp: '/nlp',
      dev: '/dev'
    }
  });
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use(authStub);

app.use('/ingest', ingestRouter);
app.use('/schedule', scheduleRouter);
app.use('/reports', reportsRouter);
app.use('/ml', mlRouter);
app.use('/nlp', nlpRouter);
if (process.env.NODE_ENV !== 'production') {
  app.use('/dev', devRouter);
}

app.use(errorHandler);


