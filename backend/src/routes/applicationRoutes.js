import { Router } from 'express';
import {
  getApplications,
  getStats,
  getApplication,
  updateApplication,
  deleteApplication,
} from '../controllers/applicationController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// All application routes require authentication.
router.use(protect);

router.get('/', getApplications);
router.get('/stats', getStats); // declared before :id so it isn't treated as an id
router.get('/:id', getApplication);
router.patch('/:id', updateApplication);
router.delete('/:id', deleteApplication);

export default router;
