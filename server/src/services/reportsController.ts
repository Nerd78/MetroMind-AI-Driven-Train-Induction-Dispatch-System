import { Request, Response } from 'express';
import { Train } from '../models/Train';
import { MileageLedger } from '../models/MileageLedger';
import { Branding } from '../models/Branding';
import { FitnessCertificate } from '../models/FitnessCertificate';

async function availability(_req: Request, res: Response) {
  const [trains, certs] = await Promise.all([Train.find({}).lean(), FitnessCertificate.find({}).lean()]);
  const byTrain = new Map<string, any[]>();
  for (const c of certs) {
    const list = byTrain.get(c.trainId) || [];
    list.push(c);
    byTrain.set(c.trainId, list);
  }
  const data = trains.map((t) => {
    const cert = (byTrain.get(t.trainsetId) || []).length;
    return { trainsetId: t.trainsetId, certificates: cert };
  });
  res.json({ data });
}

async function mileage(_req: Request, res: Response) {
  const ledgers = await MileageLedger.aggregate([
    { $group: { _id: '$trainId', last30: { $sum: '$kilometresOperated' } } },
  ]);
  res.json({ data: ledgers.map((l) => ({ trainsetId: l._id, last30Km: l.last30 })) });
}

async function branding(_req: Request, res: Response) {
  const data = await Branding.aggregate([
    { $group: { _id: '$advertiserId', trains: { $addToSet: '$trainId' } } },
  ]);
  res.json({ data: data.map((d) => ({ advertiserId: d._id, trainCount: d.trains.length })) });
}

export const reportsController = { availability, mileage, branding };


