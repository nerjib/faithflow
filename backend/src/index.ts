import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Pool } from 'pg';

import userRoutes from './routes/userRoutes';
import sunnahRoutes from './routes/sunnahRoutes';
import aiRoutes from './routes/aiRoutes';
import { initializeDatabase } from './initDb';

dotenv.config();

const app = express();
const port = process.env.PORT || 5008;

// Database Connection
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/users', userRoutes);
app.use('/api/sunnah', sunnahRoutes);
app.use('/api/ai', aiRoutes);

// Basic Health Check
app.get('/health', (req, res) => {
    res.json({ status: 'FaithFlow Backend is Breathing', timestamp: new Date() });
});

// Start Server
app.listen(port, async () => {
    console.log(`Server flowing on http://localhost:${port}`);
    await initializeDatabase();
});

export { pool };
