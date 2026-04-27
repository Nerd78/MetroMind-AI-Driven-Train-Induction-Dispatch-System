import { Request, Response } from 'express';
import { config } from '../loadEnv';

async function chat(req: Request, res: Response) {
  const { question, history } = req.body || {};
  if (!question) return res.status(400).json({ error: 'question is required' });
  try {
    const base = (config.mlServiceUrl || 'http://localhost:8000').replace(/\/$/, '');
    const url = `${base}/chat`;
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, history }),
    });
    if (!r.ok) {
      const text = await r.text();
      return res.status(502).json({ error: 'ml_service_unavailable', details: text });
    }
    const data = await r.json();
    res.json(data);
  } catch (err: any) {
    res.status(502).json({ error: 'ml_service_unavailable', details: err?.message });
  }
}

export const chatController = { chat };


