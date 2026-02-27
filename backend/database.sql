-- Database Schema for SoulSync
-- All tables prefixed with sol_

-- User Table
CREATE TABLE sol_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT, -- For future auth
    coach_name VARCHAR(50) DEFAULT 'Al-Hakim',
    xp INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    avatar_url TEXT,
    is_premium BOOLEAN DEFAULT FALSE,
    trial_used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP WITH TIME ZONE
);

-- Sunnah Checklist Table
CREATE TABLE sol_sunnah_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES sol_users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(50), -- Morning, Prayer, Evening, General
    xp_reward INTEGER DEFAULT 25,
    is_completed BOOLEAN DEFAULT FALSE,
    completion_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, title, completion_date)
);

-- Reflections/Gratitude Table
CREATE TABLE sol_reflections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES sol_users(id) ON DELETE CASCADE,
    thought TEXT NOT NULL,
    ai_response TEXT,
    spirituality_gain INTEGER DEFAULT 0,
    mindfulness_gain INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Dhikr/Tasbih Logs
CREATE TABLE sol_dhikr_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES sol_users(id) ON DELETE CASCADE,
    count INTEGER NOT NULL,
    xp_earned INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Leaderboard Snapshot (Optional, can be a view)
CREATE VIEW sol_global_leaderboard AS
SELECT 
    id, 
    username, 
    avatar_url, 
    xp, 
    level 
FROM sol_users 
ORDER BY xp DESC;
