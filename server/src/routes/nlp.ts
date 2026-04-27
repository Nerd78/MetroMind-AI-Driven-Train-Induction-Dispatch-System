import { Router } from 'express';
import { nlpController } from '../services/nlpController';
import { chatController } from '../services/chatController';

export const nlpRouter = Router();

nlpRouter.post('/query', nlpController.query);
nlpRouter.post('/chat', chatController.chat);


