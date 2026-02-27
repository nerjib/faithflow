import { Router } from 'express';
import { generateGuidance, transcribeAudio, uploadMiddleware } from '../controllers/aiController';

const router = Router();

router.post('/guidance', generateGuidance);
router.post('/transcribe', uploadMiddleware, transcribeAudio);

export default router;
