import { Router } from 'express';
import { Train } from '../models/Train';
import { FitnessCertificate } from '../models/FitnessCertificate';
import { JobCard } from '../models/JobCard';
import { Branding } from '../models/Branding';
import { CleaningSlot } from '../models/CleaningSlot';
import { StablingGeometry } from '../models/StablingGeometry';

export const devRouter = Router();

devRouter.post('/seed', async (_req, res) => {
  const now = new Date();
  await Promise.all([
    Train.deleteMany({}),
    FitnessCertificate.deleteMany({}),
    JobCard.deleteMany({}),
    Branding.deleteMany({}),
    CleaningSlot.deleteMany({}),
    StablingGeometry.deleteMany({}),
  ]);

  await Train.insertMany([
    { trainsetId: 'KMRL-001', depot: 'KochiDepot', config: {}, currentMileage: 45230, lastServiceDates: {} },
    { trainsetId: 'KMRL-002', depot: 'KochiDepot', config: {}, currentMileage: 52100, lastServiceDates: {} },
    { trainsetId: 'KMRL-003', depot: 'KochiDepot', config: {}, currentMileage: 38450, lastServiceDates: {} },
    { trainsetId: 'KMRL-004', depot: 'KochiDepot', config: {}, currentMileage: 61200, lastServiceDates: {} },
    { trainsetId: 'KMRL-005', depot: 'KochiDepot', config: {}, currentMileage: 42800, lastServiceDates: {} },
  ]);

  await FitnessCertificate.insertMany([
    { trainId: 'KMRL-001', department: 'mech', validFrom: now, validTo: new Date(now.getTime()+7*86400000), clearanceStatus: 'clear' },
    { trainId: 'KMRL-001', department: 'telecom', validFrom: now, validTo: new Date(now.getTime()+7*86400000), clearanceStatus: 'clear' },
    { trainId: 'KMRL-001', department: 'traction', validFrom: now, validTo: new Date(now.getTime()+7*86400000), clearanceStatus: 'clear' },
    { trainId: 'KMRL-002', department: 'mech', validFrom: now, validTo: new Date(now.getTime()+2*86400000), clearanceStatus: 'warning' },
    { trainId: 'KMRL-002', department: 'telecom', validFrom: now, validTo: new Date(now.getTime()+2*86400000), clearanceStatus: 'open' },
    { trainId: 'KMRL-003', department: 'mech', validFrom: now, validTo: new Date(now.getTime()+5*86400000), clearanceStatus: 'clear' },
    { trainId: 'KMRL-003', department: 'telecom', validFrom: now, validTo: new Date(now.getTime()+5*86400000), clearanceStatus: 'clear' },
    { trainId: 'KMRL-003', department: 'traction', validFrom: now, validTo: new Date(now.getTime()+5*86400000), clearanceStatus: 'clear' },
    { trainId: 'KMRL-004', department: 'mech', validFrom: now, validTo: now, clearanceStatus: 'open' },
    { trainId: 'KMRL-005', department: 'mech', validFrom: now, validTo: new Date(now.getTime()+6*86400000), clearanceStatus: 'clear' },
    { trainId: 'KMRL-005', department: 'telecom', validFrom: now, validTo: new Date(now.getTime()+6*86400000), clearanceStatus: 'clear' },
    { trainId: 'KMRL-005', department: 'traction', validFrom: now, validTo: new Date(now.getTime()+6*86400000), clearanceStatus: 'clear' },
  ]);

  await JobCard.insertMany([
    { jobId: 'JC-1', trainId: 'KMRL-001', source: 'Maximo', status: 'closed', priority: 'low', estimatedDowntimeHours: 0 },
    { jobId: 'JC-2', trainId: 'KMRL-002', source: 'Maximo', status: 'open', priority: 'high', estimatedDowntimeHours: 5 },
    { jobId: 'JC-3', trainId: 'KMRL-004', source: 'Maximo', status: 'open', priority: 'critical', estimatedDowntimeHours: 12 },
  ]);

  await Branding.insertMany([
    { trainId: 'KMRL-001', advertiserId: 'ADV-1', requiredExposureHours: 20, activeWindow: { start: now, end: new Date(now.getTime()+10*86400000) } },
    { trainId: 'KMRL-003', advertiserId: 'ADV-2', requiredExposureHours: 10, activeWindow: { start: now, end: new Date(now.getTime()+8*86400000) } },
  ]);

  await CleaningSlot.insertMany([
    { date: now, bayId: 'Bay-A', manpowerAvailable: 5, slotStart: '22:00', slotEnd: '23:00' },
    { date: now, bayId: 'Bay-B', manpowerAvailable: 3, slotStart: '23:30', slotEnd: '00:30' },
  ]);

  await StablingGeometry.insertMany([
    { depotId: 'KochiDepot', bayId: 'Track-1-A', coordinates: [], connectTo: [], shuntCost: 2 },
    { depotId: 'KochiDepot', bayId: 'Track-1-C', coordinates: [], connectTo: [], shuntCost: 3 },
    { depotId: 'KochiDepot', bayId: 'IBL-1', coordinates: [], connectTo: [], shuntCost: 8 },
    { depotId: 'KochiDepot', bayId: 'IBL-2', coordinates: [], connectTo: [], shuntCost: 7 },
  ]);

  res.json({ ok: true });
});



