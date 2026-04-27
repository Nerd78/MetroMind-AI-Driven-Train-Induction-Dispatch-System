import { Router } from 'express';
import { reportsController } from '../services/reportsController';

export const reportsRouter = Router();

reportsRouter.get('/availability', reportsController.availability);
reportsRouter.get('/mileage', reportsController.mileage);
reportsRouter.get('/branding', reportsController.branding);


