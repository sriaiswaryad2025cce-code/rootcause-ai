import { Router } from 'express';
import { dbState } from '../config/db.js';

const router = Router();

// Used by Render / uptime monitors. Always 200 while the process is alive;
// `db` reports dependency state without leaking details.
router.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'rootcause-ai-api',
    uptimeSeconds: Math.round(process.uptime()),
    db: dbState(),
    timestamp: new Date().toISOString(),
  });
});

export default router;
