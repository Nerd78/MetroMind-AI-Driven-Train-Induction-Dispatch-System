import { Request, Response } from 'express';
import { config } from '../loadEnv';

function buildPrompt(question: string) {
  return `You are an assistant for Kochi Metro Rail induction planning. \n
Return ONLY valid JSON with this schema: {"trains": string[], "issues": string[], "recommendedActions": string[], "answer": string}.\n
Use available domain terms: fitness certificates (mech, telecom, traction), job cards (open/closed, priority), branding conflicts, mileage, cleaning slots, stabling shunt cost.\n
User question: ${question}`;
}

async function callOllama(prompt: string) {
  const base = (config.ollamaHost || 'http://localhost:11434').replace(/\/$/, '');
  const url = `${base}/api/generate`;
  const body = {
    model: config.ollamaModel || 'mistral',
    prompt,
    stream: false,
    options: { temperature: 0.2 },
    format: 'json',
  } as any;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`Ollama error ${res.status}`);
  }
  const data = await res.json();
  // Ollama /api/generate returns { response, ... }
  const text: string = data.response ?? '';
  let parsed: any;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = { answer: text };
  }
  return parsed;
}

async function query(req: Request, res: Response) {
  const { question } = req.body || {};
  if (!question) return res.status(400).json({ error: 'question is required' });
  try {
    const prompt = buildPrompt(question);
    const result = await callOllama(prompt);
    const structured = {
      trains: Array.isArray(result.trains) ? result.trains : [],
      issues: Array.isArray(result.issues) ? result.issues : [],
      recommendedActions: Array.isArray(result.recommendedActions) ? result.recommendedActions : [],
      answer: typeof result.answer === 'string' ? result.answer : 'See structured fields',
    };
    res.json(structured);
  } catch (err: any) {
    res.status(502).json({ error: 'LLM_unavailable', details: err?.message });
  }
}

export const nlpController = { query };


