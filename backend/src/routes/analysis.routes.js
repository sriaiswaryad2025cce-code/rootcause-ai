import { Router } from 'express';
import { protect } from '../middleware/auth.js';

import {
  analyzeLogFile,
  getInvestigations,
  getInvestigationById,
} from '../controllers/analysis.controller.js';

const router = Router();

router.use(protect);

// Get investigation history
router.get('/history', getInvestigations);

// Get one investigation by ID
router.get('/:id', getInvestigationById);

// Analyze uploaded log file
router.post('/:id/analyze', analyzeLogFile);

export default router;