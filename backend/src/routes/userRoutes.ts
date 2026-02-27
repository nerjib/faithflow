import { Router } from 'express';
import { getLeaderboard, updateUserXP, getUserProfile, registerUser, loginUser, deleteUser, updateSubscriptionStatus } from '../controllers/userController';

const router = Router();

router.get('/me', getUserProfile);
router.get('/leaderboard', getLeaderboard);
router.patch('/xp', updateUserXP);
router.post('/register', registerUser);
router.post('/login', loginUser);
router.patch('/subscription', updateSubscriptionStatus);
router.delete('/:userId', deleteUser);

export default router;
