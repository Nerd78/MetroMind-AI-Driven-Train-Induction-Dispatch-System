import { Router } from 'express';
import { scheduleController } from '../services/scheduleController';

export const scheduleRouter = Router();

scheduleRouter.get('/run', scheduleController.runSchedule);
scheduleRouter.post('/simulate', scheduleController.simulate);
scheduleRouter.get('/:id', scheduleController.getRunById);


