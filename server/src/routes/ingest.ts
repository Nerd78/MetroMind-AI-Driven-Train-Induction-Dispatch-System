import { Router } from 'express';
import multer from 'multer';
import { requireRole } from '../middleware/auth';
import { ingestController } from '../services/ingestController';

const upload = multer({ storage: multer.memoryStorage() });

export const ingestRouter = Router();

ingestRouter.post('/maximo', requireRole(['admin']), upload.single('file'), ingestController.ingestMaximo);
ingestRouter.post('/iot', requireRole(['admin']), ingestController.ingestIot);
ingestRouter.post('/manual', requireRole(['admin']), ingestController.ingestManual);
ingestRouter.post('/csv', requireRole(['admin']), upload.single('file'), ingestController.ingestCsv);
ingestRouter.post('/branding', requireRole(['admin']), upload.single('file'), ingestController.ingestBranding);


