import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../index';

export const getLeaderboard = async (req: Request, res: Response) => {
    try {
        const { timeframe } = req.query; // daily, weekly, all_time

        // For now, we'll fetch from sol_users ordered by XP
        // In a full implementation, we'd join with a sol_leaderboard table or filter by date
        const result = await pool.query(
            'SELECT id, username, avatar_url, xp, level FROM sol_users ORDER BY xp DESC LIMIT 20'
        );

        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching leaderboard:', error);
        res.status(500).json({ error: 'Failed to access the Hall of Faith.' });
    }
};

export const getUserProfile = async (req: Request, res: Response) => {
    const { userId } = req.query;
    try {
        const result = await pool.query(
            'SELECT id, username, email, xp, level, avatar_url, is_premium, trial_used FROM sol_users WHERE id = $1',
            [userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Soul not found.' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error fetching user profile:', error);
        res.status(500).json({ error: 'Failed to retrieve your spiritual records.' });
    }
};

export const updateUserXP = async (req: Request, res: Response) => {
    const { userId, xpAmount } = req.body;
    try {
        const result = await pool.query(
            'UPDATE sol_users SET xp = xp + $1 WHERE id = $2 RETURNING *',
            [xpAmount, userId]
        );
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error updating XP:', error);
        res.status(500).json({ error: 'Failed to bestow Barakah.' });
    }
};

export const registerUser = async (req: Request, res: Response) => {
    const { username, email, password } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await pool.query(
            'INSERT INTO sol_users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email, xp, level, is_premium, trial_used',
            [username, email, hashedPassword]
        );
        res.status(201).json(result.rows[0]);
    } catch (error: any) {
        if (error.code === '23505') {
            return res.status(400).json({ error: 'Username or email already exists.' });
        }
        console.error('Registration Error:', error);
        res.status(500).json({ error: 'Failed to create your soul profile.' });
    }
};

export const loginUser = async (req: Request, res: Response) => {
    const { email, password } = req.body;
    try {
        const result = await pool.query(
            'SELECT id, username, email, password_hash, xp, level, avatar_url, is_premium, trial_used FROM sol_users WHERE email = $1',
            [email]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Invalid spiritual credentials.' });
        }

        const user = result.rows[0];
        const isMatch = await bcrypt.compare(password, user.password_hash);

        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid spiritual credentials.' });
        }

        // Don't send back the hash
        delete user.password_hash;
        res.json(user);
    } catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({ error: 'Authentication failed.' });
    }
};

export const deleteUser = async (req: Request, res: Response) => {
    const { userId } = req.params;
    try {
        const result = await pool.query(
            'DELETE FROM sol_users WHERE id = $1 RETURNING id',
            [userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Soul not found.' });
        }

        res.json({ message: 'Your spiritual records have been respectfully expunged.', id: result.rows[0].id });
    } catch (error) {
        console.error('Delete User Error:', error);
        res.status(500).json({ error: 'Failed to delete your account.' });
    }
};

export const updateSubscriptionStatus = async (req: Request, res: Response) => {
    const { userId, isPremium } = req.body;
    try {
        // If they are becoming premium, they've used their trial
        const query = isPremium
            ? 'UPDATE sol_users SET is_premium = $1, trial_used = TRUE WHERE id = $2 RETURNING id, is_premium, trial_used'
            : 'UPDATE sol_users SET is_premium = $1 WHERE id = $2 RETURNING id, is_premium, trial_used';

        const result = await pool.query(query, [isPremium, userId]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Soul not found.' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Update Subscription Error:', error);
        res.status(500).json({ error: 'Failed to update your spiritual status.' });
    }
};
