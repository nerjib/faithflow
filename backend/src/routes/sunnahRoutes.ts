import { Router } from 'express';
import { toggleSunnahItem, getWeeklyStreak, getWeeklySunnah } from '../controllers/sunnahController';

const router = Router();

router.post('/toggle', toggleSunnahItem);
router.get('/streak', getWeeklyStreak);
router.get('/weekly', getWeeklySunnah);

export default router;
