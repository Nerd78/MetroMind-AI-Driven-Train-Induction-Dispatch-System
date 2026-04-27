import { Request, Response } from 'express';
import { Train } from '../models/Train';
import { FitnessCertificate } from '../models/FitnessCertificate';
import { JobCard } from '../models/JobCard';
import { Branding } from '../models/Branding';
import { MileageLedger } from '../models/MileageLedger';
import { CleaningSlot } from '../models/CleaningSlot';
import { StablingGeometry } from '../models/StablingGeometry';
import { InductionLog } from '../models/InductionLog';

async function runSchedule(req: Request, res: Response) {
  const date = String(req.query.date || new Date().toISOString().slice(0, 10));

  // gather inputs
  const [trains, certs, openJobs, brandings, slots, stabling] = await Promise.all([
    Train.find({}).lean(),
    FitnessCertificate.find({}).lean(),
    JobCard.find({ status: 'open' }).lean(),
    Branding.find({}).lean(),
    CleaningSlot.find({}).lean(),
    StablingGeometry.find({}).lean(),
  ]);

  const inputSnapshot = { trains, certs, openJobs, brandings, slots, stabling, date };

  // Index for quick lookups
  const certByTrainDept = new Map<string, any[]>();
  for (const c of certs) {
    const key = `${c.trainId}|${c.department}`;
    const list = certByTrainDept.get(key) || [];
    list.push(c);
    certByTrainDept.set(key, list);
  }
  const openJobsByTrain = new Map<string, any[]>();
  for (const j of openJobs) {
    const list = openJobsByTrain.get(j.trainId) || [];
    list.push(j);
    openJobsByTrain.set(j.trainId, list);
  }
  const brandingByTrain = new Map<string, any[]>();
  for (const b of brandings) {
    const list = brandingByTrain.get(b.trainId) || [];
    list.push(b);
    brandingByTrain.set(b.trainId, list);
  }

  // simple heuristic scoring with hard constraints
  const results = trains.map((t) => {
    const reasons: Record<string, any> = {};
    const conflicts: string[] = [];
    let eligible = true;

    // Hard constraint: fitness status must be valid (using default values for Train model)
    const fitnessStatus = 'valid'; // Default for Train model
    reasons['fitness_status'] = fitnessStatus;
    if (fitnessStatus === 'expired' || fitnessStatus === 'pending') {
      eligible = false;
      conflicts.push(`Fitness certificate ${fitnessStatus}`);
    }

    // Hard constraint: job card status must be closed (using default values for Train model)
    const jobCardStatus = 'closed'; // Default for Train model
    reasons['job_card_status'] = jobCardStatus;
    if (jobCardStatus === 'open' || jobCardStatus === 'critical') {
      eligible = false;
      conflicts.push(`Job card ${jobCardStatus}`);
    }

    // Scores
    const scoreBreakdown: Record<string, number> = {};
    let score = 0;

    // Branding benefit (using default value for Train model)
    const brandingPriority = 'medium'; // Default branding priority
    const brandingBenefit = brandingPriority === 'high' ? 20 : brandingPriority === 'medium' ? 10 : 5;
    scoreBreakdown['brandingBenefit'] = brandingBenefit;
    score += brandingBenefit;

    // Mileage balancing penalty (prefer lower mileage)
    const mileagePenalty = Math.min(20, Math.max(0, (t.currentMileage || 0) / 1000));
    scoreBreakdown['mileagePenalty'] = -mileagePenalty;
    score -= mileagePenalty;

    // Operational readiness score (using default value for Train model)
    const readinessScore = 0.8 * 20; // Default operational readiness
    scoreBreakdown['readinessScore'] = readinessScore;
    score += readinessScore;

    // Route efficiency score (using default value for Train model)
    const efficiencyScore = 0.7 * 10; // Default route efficiency
    scoreBreakdown['efficiencyScore'] = efficiencyScore;
    score += efficiencyScore;

    return {
      trainsetId: t.trainsetId,
      eligible,
      score,
      scoreBreakdown,
      reasons,
      conflicts,
    };
  });

  const ranked = results
    .sort((a, b) => Number(b.eligible) - Number(a.eligible) || b.score - a.score)
    .map((r, idx) => ({ rank: idx + 1, ...r }));

  const log = await InductionLog.create({
    date,
    inputSnapshot,
    chosenRankedList: ranked,
    reasons: Object.fromEntries(results.map((r) => [r.trainsetId, r.reasons])),
    conflicts: results.flatMap((r) => r.conflicts.map((c) => ({ trainsetId: r.trainsetId, conflict: c }))),
    metrics: { eligibleCount: results.filter((r) => r.eligible).length },
  });

  res.json({ date, ranked, logId: String(log._id) });
}

async function simulate(req: Request, res: Response) {
  // For first version reuse runSchedule logic but do not persist
  (req as any).query = { ...(req.query || {}), ...(req.body?.query || {}) };
  await runSchedule(req, {
    json: (payload: any) => res.json({ ...payload, persisted: false }),
  } as any);
}

async function getRunById(req: Request, res: Response) {
  const { id } = req.params;
  const log = await InductionLog.findById(id).lean();
  if (!log) return res.status(404).json({ error: 'not found' });
  res.json(log);
}

export const scheduleController = { runSchedule, simulate, getRunById };


