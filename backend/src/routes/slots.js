import { Router } from 'express';
import { getSlotsOverview, getSlotsGrid } from '../services/slotsService.js';

const router = Router();

// GET /api/slots/:site/overview -> { total, occupied, free }
router.get('/:site/overview', (req, res) => {
  const { site } = req.params;
  const overview = getSlotsOverview(site);
  if (!overview) return res.status(404).json({ error: 'Unknown site' });
  return res.json(overview);
});

// GET /api/slots/:site/grid -> grid layout data
router.get('/:site/grid', (req, res) => {
  const { site } = req.params;
  const grid = getSlotsGrid(site);
  if (!grid) return res.status(404).json({ error: 'Unknown site' });
  return res.json(grid);
});

export default router;


