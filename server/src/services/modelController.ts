import { Request, Response } from 'express';
import { config } from '../loadEnv';

function mlBase(): string {
  return (config.mlServiceUrl || 'http://localhost:8000').replace(/\/$/, '');
}

async function trainModel(_req: Request, res: Response) {
  try {
    const r = await fetch(`${mlBase()}/model/train`, { method: 'POST' });
    const text = await r.text();
    if (!r.ok) return res.status(502).json({ error: 'ml_train_failed', details: text });
    return res.type('application/json').send(text);
  } catch (err: any) {
    return res.status(502).json({ error: 'ml_service_unavailable', details: err?.message });
  }
}

async function predictModel(req: Request, res: Response) {
  try {
    const r = await fetch(`${mlBase()}/model/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body || {}),
    });
    const text = await r.text();
    if (!r.ok) return res.status(502).json({ error: 'ml_predict_failed', details: text });
    return res.type('application/json').send(text);
  } catch (err: any) {
    return res.status(502).json({ error: 'ml_service_unavailable', details: err?.message });
  }
}

async function modelStatus(_req: Request, res: Response) {
  try {
    const r = await fetch(`${mlBase()}/health`);
    const text = await r.text();
    if (!r.ok) return res.status(502).json({ error: 'ml_status_failed', details: text });
    return res.type('application/json').send(text);
  } catch (err: any) {
    return res.status(502).json({ error: 'ml_service_unavailable', details: err?.message });
  }
}

export const modelController = { trainModel, predictModel, modelStatus };


