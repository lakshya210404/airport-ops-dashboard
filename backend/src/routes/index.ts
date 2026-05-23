import { Router } from 'express';
import { getRecentEvents } from '../db/events';
import { computeStats, state } from '../state';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

router.get('/runways', (_req, res) => {
  res.json(state.runways);
});

router.get('/gates', (_req, res) => {
  res.json(state.gates);
});

router.get('/aircraft', (_req, res) => {
  res.json(state.aircraft);
});

router.get('/events', async (_req, res) => {
  try {
    const events = await getRecentEvents(50);
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

router.get('/stats', (_req, res) => {
  res.json(computeStats());
});

export default router;
