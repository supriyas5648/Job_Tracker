import { Router } from 'express';
import { connectGmail, scanGmail } from '../controllers/gmailController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.post('/connect', protect, connectGmail);
router.post('/scan', protect, scanGmail);

export default router;
