/**
 * User Service for FaithFlow
 * Handles communication with the FaithFlow Express backend.
 */

import { Platform } from 'react-native';

// --- CONFIGURATION ---
// 1. For iOS Simulator: use 'http://localhost:5008'
// 2. For Android Emulator: use 'http://10.0.2.2:5008'
// 3. For Physical Device: use your machine's local IP (e.g., 'http://192.168.x.x:5008')
const LOCAL_IP = '192.168.65.93'; // Your current detected IP
const PORT = '5008';

const BASE_URL = Platform.select({
    ios: `http://localhost:${PORT}`, // Works for iOS Simulator
    android: `http://192.168.65.93:${PORT}`, // Works for Android Emulator
    default: `http://${LOCAL_IP}:${PORT}`, // Fallback for physical devices or other cases
});

export interface UserProfile {
    id: string;
    username: string;
    email: string;
    xp: number;
    level: number;
    avatar_url: string;
    is_premium: boolean;
    trial_used: boolean;
}

export const UserService = {
    /**
     * Fetch the user's profile and current Barakah (XP) levels
     */
    getProfile: async (userId: string): Promise<UserProfile> => {
        try {
            const response = await fetch(`${BASE_URL}/api/users/me?userId=${userId}`);
            if (!response.ok) throw new Error('Failed to fetch profile');
            return await response.json();
        } catch (error) {
            console.error('UserService Error (getProfile):', error);
            throw error;
        }
    },

    /**
     * Update/Sync the user's XP on the backend
     */
    syncXP: async (userId: string, xpAmount: number): Promise<UserProfile> => {
        try {
            const response = await fetch(`${BASE_URL}/api/users/xp`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, xpAmount }),
            });
            if (!response.ok) throw new Error('Failed to sync XP');
            return await response.json();
        } catch (error) {
            console.error('UserService Error (syncXP):', error);
            throw error;
        }
    },

    /**
     * Fetch global architects for the Hall of Faith leaderboard
     */
    getLeaderboard: async (timeframe: string = 'all_time'): Promise<UserProfile[]> => {
        try {
            const response = await fetch(`${BASE_URL}/api/users/leaderboard?timeframe=${timeframe}`);
            if (!response.ok) throw new Error('Failed to fetch leaderboard');
            return await response.json();
        } catch (error) {
            console.error('UserService Error (getLeaderboard):', error);
            // Fallback for UI resilience
            return [];
        }
    },

    /**
     * Sync a Sunnah habit completion to the backend
     */
    syncSunnahCompletion: async (userId: string, title: string, category: string, xpReward: number, isCompleted: boolean) => {
        try {
            const response = await fetch(`${BASE_URL}/api/sunnah/toggle`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, title, category, xpReward, isCompleted }),
            });
            if (!response.ok) throw new Error('Failed to sync Sunnah completion');
            return await response.json();
        } catch (error) {
            console.error('UserService Error (syncSunnahCompletion):', error);
            throw error;
        }
    },

    /**
     * Fetch the user's 7-day streak data
     */
    getSunnahStreak: async (userId: string): Promise<boolean[]> => {
        try {
            const response = await fetch(`${BASE_URL}/api/sunnah/streak?userId=${userId}`);
            if (!response.ok) throw new Error('Failed to fetch streak');
            const data = await response.json();
            return data.streak;
        } catch (error) {
            console.error('UserService Error (getSunnahStreak):', error);
            // Fallback: 7 days of "no completion"
            return Array(7).fill(false);
        }
    },

    /**
     * Register a new user
     */
    register: async (username: string, email: string, password?: string): Promise<UserProfile> => {
        try {
            const response = await fetch(`${BASE_URL}/api/users/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password }),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Registration failed');
            }
            return await response.json();
        } catch (error) {
            console.error('UserService Error (register):', error);
            throw error;
        }
    },

    /**
     * Login an existing user
     */
    login: async (email: string, password?: string): Promise<UserProfile> => {
        try {
            const response = await fetch(`${BASE_URL}/api/users/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Login failed');
            }
            return await response.json();
        } catch (error) {
            console.error('UserService Error (login):', error);
            throw error;
        }
    },

    /**
     * Delete the user's account and all associated data
     */
    deleteAccount: async (userId: string): Promise<void> => {
        try {
            const response = await fetch(`${BASE_URL}/api/users/${userId}`, {
                method: 'DELETE',
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Account deletion failed');
            }
        } catch (error) {
            console.error('UserService Error (deleteAccount):', error);
            throw error;
        }
    },

    /**
     * Sync subscription status with the backend
     */
    syncSubscriptionStatus: async (userId: string, isPremium: boolean): Promise<any> => {
        try {
            const response = await fetch(`${BASE_URL}/api/users/subscription`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, isPremium }),
            });
            if (!response.ok) throw new Error('Failed to sync subscription status');
            return await response.json();
        } catch (error) {
            console.error('UserService Error (syncSubscriptionStatus):', error);
            throw error;
        }
    },

    /**
     * Fetch the current Sunnah of the Week from the backend
     */
    getWeeklySunnah: async (): Promise<any> => {
        try {
            const response = await fetch(`${BASE_URL}/api/sunnah/weekly`);
            if (!response.ok) throw new Error('Failed to fetch weekly Sunnah');
            return await response.json();
        } catch (error) {
            console.error('UserService Error (getWeeklySunnah):', error);
            throw error;
        }
    }
};
