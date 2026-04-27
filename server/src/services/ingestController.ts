import { Request, Response } from 'express';
import { parse } from 'csv-parse/sync';
import { JobCard } from '../models/JobCard';
import { FitnessCertificate } from '../models/FitnessCertificate';
import { Branding } from '../models/Branding';

async function ingestMaximo(req: Request, res: Response) {
  const payload = req.file ? req.file.buffer.toString('utf8') : (req.body && req.body.records);
  let records: any[] = [];
  if (typeof payload === 'string') {
    // try CSV
    records = parse(payload, { columns: true, skip_empty_lines: true });
  } else if (Array.isArray(payload)) {
    records = payload;
  }
  const docs = records.map((r: any) => ({
    jobId: String(r.jobId || r.JOBID || r.ticket || r.Ticket || Math.random().toString(36).slice(2)),
    trainId: String(r.trainId || r.TRAINID || r.trainsetId || r.TRAINSETID || 'UNKNOWN'),
    source: 'Maximo' as const,
    status: (String(r.status || r.STATUS || 'open').toLowerCase() === 'closed') ? 'closed' : 'open',
    priority: normalizePriority(r.priority || r.PRIORITY),
    estimatedDowntimeHours: Number(r.estimatedDowntime || r.DOWNTIME_HRS || 0),
  }));
  const bulk = JobCard.bulkWrite(
    docs.map((d) => ({ updateOne: { filter: { jobId: d.jobId }, update: { $set: d }, upsert: true } }))
  );
  const result = await bulk;
  res.json({ ingested: docs.length, result });
}

async function ingestIot(req: Request, res: Response) {
  const items = Array.isArray(req.body) ? req.body : [req.body];
  const docs = items.map((i) => ({
    trainId: String(i.trainId),
    department: String(i.department),
    validFrom: new Date(i.validFrom),
    validTo: new Date(i.validTo),
    clearanceStatus: mapClearance(i.clearanceStatus),
  }));
  const bulk = await FitnessCertificate.bulkWrite(
    docs.map((d) => ({
      updateOne: {
        filter: { trainId: d.trainId, department: d.department, validTo: d.validTo },
        update: { $set: d },
        upsert: true,
      },
    }))
  );
  res.json({ upserted: docs.length, result: bulk });
}

async function ingestManual(req: Request, res: Response) {
  // For now accept passthrough for jobCards and certificates
  const { jobCards = [], certificates = [] } = req.body || {};
  const jcOps = JobCard.bulkWrite(
    jobCards.map((d: any) => ({ updateOne: { filter: { jobId: d.jobId }, update: { $set: d }, upsert: true } }))
  );
  const certOps = FitnessCertificate.bulkWrite(
    certificates.map((d: any) => ({
      updateOne: {
        filter: { trainId: d.trainId, department: d.department, validTo: new Date(d.validTo) },
        update: { $set: { ...d, validTo: new Date(d.validTo), validFrom: new Date(d.validFrom) } },
        upsert: true,
      },
    }))
  );
  const [jc, fc] = await Promise.all([jcOps, certOps]);
  res.json({ jobCards: jc, certificates: fc });
}

async function ingestCsv(req: Request, res: Response) {
  if (!req.file) return res.status(400).json({ error: 'file is required' });
  const text = req.file.buffer.toString('utf8');
  const { type = 'jobCards' } = req.query as any;
  const rows = parse(text, { columns: true, skip_empty_lines: true });
  if (type === 'jobCards') {
    const docs = rows.map((r: any) => ({
      jobId: String(r.jobId),
      trainId: String(r.trainId),
      source: 'Maximo' as const,
      status: String(r.status) === 'closed' ? 'closed' : 'open',
      priority: normalizePriority(r.priority),
      estimatedDowntimeHours: Number(r.estimatedDowntimeHours || 0),
    }));
    const bulk = await JobCard.bulkWrite(
      docs.map((d) => ({ updateOne: { filter: { jobId: d.jobId }, update: { $set: d }, upsert: true } }))
    );
    return res.json({ upserted: docs.length, result: bulk });
  }
  if (type === 'certificates') {
    const docs = rows.map((r: any) => ({
      trainId: String(r.trainId),
      department: String(r.department),
      validFrom: new Date(r.validFrom),
      validTo: new Date(r.validTo),
      clearanceStatus: mapClearance(r.clearanceStatus),
    }));
    const bulk = await FitnessCertificate.bulkWrite(
      docs.map((d) => ({
        updateOne: { filter: { trainId: d.trainId, department: d.department, validTo: d.validTo }, update: { $set: d }, upsert: true },
      }))
    );
    return res.json({ upserted: docs.length, result: bulk });
  }
  return res.status(400).json({ error: `unknown type ${type}` });
}

// Insert or upsert Branding documents (JSON body or CSV upload)
async function ingestBranding(req: Request, res: Response) {
  try {
    let rows: any[] = [];
    if (req.file && req.file.buffer) {
      const text = req.file.buffer.toString('utf8');
      rows = parse(text, { columns: true, skip_empty_lines: true });
    } else if (Array.isArray(req.body)) {
      rows = req.body;
    } else if (Array.isArray((req.body as any)?.records)) {
      rows = (req.body as any).records;
    } else if (req.body && typeof req.body === 'object') {
      rows = [req.body];
    }

    const docs = rows.map((r: any) => ({
      trainId: String(r.trainId || r.TRAINID || r.Train_ID || r.TrainId || ''),
      advertiserId: String(r.advertiserId || r.ADVERTISERID || r.AdvertiserId || r.brand || r.Brand || ''),
      requiredExposureHours: Number(r.requiredExposureHours || r.RequiredExposureHours || r.exposure || 0),
      activeWindow: {
        start: new Date(r.start || r.Start || r.activeStart || r.ActiveStart || Date.now()),
        end: new Date(r.end || r.End || r.activeEnd || r.ActiveEnd || Date.now()),
      },
    }));

    const bulk = await Branding.bulkWrite(
      docs.map((d) => ({
        updateOne: {
          filter: { trainId: d.trainId, advertiserId: d.advertiserId, 'activeWindow.end': d.activeWindow.end },
          update: { $set: d },
          upsert: true,
        },
      }))
    );

    return res.json({ upserted: docs.length, result: bulk });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to ingest branding' });
  }
}

function normalizePriority(p: any): 'low' | 'medium' | 'high' | 'critical' {
  const s = String(p || '').toLowerCase();
  if (['critical', 'cri', '4'].includes(s)) return 'critical';
  if (['high', 'h', '3'].includes(s)) return 'high';
  if (['medium', 'med', '2'].includes(s)) return 'medium';
  return 'low';
}

function mapClearance(v: any): 'open' | 'clear' | 'warning' {
  const s = String(v || '').toLowerCase();
  if (['clear', 'ok', 'pass'].includes(s)) return 'clear';
  if (['warning', 'warn'].includes(s)) return 'warning';
  return 'open';
}



export const ingestController = { ingestMaximo, ingestIot, ingestManual, ingestCsv, ingestBranding };


