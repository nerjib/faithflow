import { Request, Response } from 'express';
import { pool } from '../index';

export const toggleSunnahItem = async (req: Request, res: Response) => {
    const { userId, title, category, xpReward, isCompleted } = req.body;
    console.log(req.body);
    try {
        if (isCompleted) {
            await pool.query(
                `INSERT INTO sol_sunnah_items (user_id, title, category, xp_reward, is_completed, completion_date)
                 VALUES ($1, $2, $3, $4, true, CURRENT_DATE)
                 ON CONFLICT (user_id, title, completion_date) DO UPDATE SET is_completed = true`,
                [userId, title, category, xpReward]
            );

            await pool.query(
                'UPDATE sol_users SET xp = xp + $1 WHERE id = $2',
                [xpReward, userId]
            );
        } else {
            await pool.query(
                'DELETE FROM sol_sunnah_items WHERE user_id = $1 AND title = $2 AND completion_date = CURRENT_DATE',
                [userId, title]
            );
        }

        res.json({ success: true });
    } catch (error) {
        console.error('Error toggling sunnah item:', error);
        res.status(500).json({ error: 'Failed to record your sunnah act.' });
    }
};

export const getWeeklyStreak = async (req: Request, res: Response) => {
    const { userId } = req.query;
    try {
        const result = await pool.query(
            `SELECT DISTINCT completion_date 
             FROM sol_sunnah_items 
             WHERE user_id = $1 AND completion_date > CURRENT_DATE - INTERVAL '7 days'
             ORDER BY completion_date ASC`,
            [userId]
        );

        const today = new Date();
        const streak = Array.from({ length: 7 }).map((_, i) => {
            const date = new Date();
            date.setDate(today.getDate() - (6 - i));
            const dateString = date.toISOString().split('T')[0];

            return result.rows.some(row => {
                const rowDate = new Date(row.completion_date);
                return rowDate.toISOString().split('T')[0] === dateString;
            });
        });

        res.json({ streak });
    } catch (error) {
        console.error('Error fetching streak:', error);
        res.status(500).json({ error: 'Failed to calculate your spiritual momentum.' });
    }
};

const WEEKLY_SUNNAH_ITEMS = [
    {
        id: 'w1',
        title: 'Revive a Sunnah of Eating',
        description: 'Invite a friend or neighbor over for a meal this week.',
        category: 'Weekly',
        xp: 250,
        hadith: '"The best of you are those who feed others." (Ahmad)'
    },
    {
        id: 'w2',
        title: 'Spreading Salam',
        description: 'Be the first to say Salam to everyone you meet this week, including those you don\'t know.',
        category: 'Weekly',
        xp: 200,
        hadith: '"Spread Peace (Salam) and you will be safe." (Al-Adab Al-Mufrad)'
    },
    {
        id: 'w3',
        title: 'Visit the Sick',
        description: 'Take 15 minutes to visit a family member or friend who is feeling unwell.',
        category: 'Weekly',
        xp: 300,
        hadith: '"When a Muslim visits a sick Muslim at dawn, seventy thousand angels pray for him until evening." (Tirmidhi)'
    },
    {
        id: 'w4',
        title: 'The Gift of Giving',
        description: 'Give a small, thoughtful gift to someone you love "just because".',
        category: 'Weekly',
        xp: 200,
        hadith: '"Give gifts and you will love one another." (Al-Bukhari)'
    },
];

export const getWeeklySunnah = async (req: Request, res: Response) => {
    try {
        const now = new Date();
        const startOfYear = new Date(now.getFullYear(), 0, 1);
        const diff = now.getTime() - startOfYear.getTime();
        const oneWeek = 1000 * 60 * 60 * 24 * 7;
        const weekNumber = Math.floor(diff / oneWeek);

        const index = weekNumber % WEEKLY_SUNNAH_ITEMS.length;
        res.json(WEEKLY_SUNNAH_ITEMS[index]);
    } catch (error) {
        console.error('Error fetching weekly sunnah:', error);
        res.status(500).json({ error: 'Failed to find the weekly spiritual path.' });
    }
};
