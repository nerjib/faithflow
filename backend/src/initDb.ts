import { pool } from './index';
import fs from 'fs';
import path from 'path';

export const initializeDatabase = async () => {
    console.log('--- Initializing SoulSync Database ---');

    // 1. Try to create tables from schema
    try {
        const sqlPath = path.join(__dirname, '../database.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');
        await pool.query(sql);
        console.log('Database schema applied successfully.');
    } catch (error: any) {
        if (error.code === '42P07') {
            console.log('Database tables already exist. Skipping creation.');
        } else {
            console.warn('Initial schema application warning:', error.message);
        }
    }

    // 2. Ensure specific migrations/constraints are present
    try {
        await pool.query(`
            ALTER TABLE sol_sunnah_items 
            ADD CONSTRAINT unique_user_sunnah_daily UNIQUE (user_id, title, completion_date);
        `);
        console.log('Applied unique constraint to sol_sunnah_items.');
    } catch (e: any) {
        // 42710 = duplicate_object, 42P07 = duplicate_table/relation
        if (e.code === '42710' || e.code === '42P07') {
            console.log('Unique constraint already exists on sol_sunnah_items.');
        } else {
            console.error('Migration error (uniqueness):', e.message);
        }
    }

    // 3. Ensure is_premium column exists in sol_users
    try {
        await pool.query(`
            ALTER TABLE sol_users 
            ADD COLUMN IF NOT EXISTS is_premium BOOLEAN DEFAULT FALSE;
        `);
        console.log('Verified is_premium column in sol_users.');
    } catch (e: any) {
        console.error('Migration error (is_premium):', e.message);
    }

    // 4. Ensure trial_used column exists in sol_users
    try {
        await pool.query(`
            ALTER TABLE sol_users 
            ADD COLUMN IF NOT EXISTS trial_used BOOLEAN DEFAULT FALSE;
        `);
        console.log('Verified trial_used column in sol_users.');
    } catch (e: any) {
        console.error('Migration error (trial_used):', e.message);
    }
};
