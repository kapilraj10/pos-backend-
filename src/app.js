import express from 'express';
import cors from 'cors';
import { pool, query } from './config/db.js';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database test route
app.get("/api/db-test", async (req, res) => {
    try {
        const result = await query('SELECT version()');
        const { version } = result[0];
        res.status(200).json({ 
            success: true, 
            message: `PostgreSQL version: ${version}` 
        });
    } catch (error) {
        console.error('Database query error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Database connection failed',
            error: error.message
        });
    }
});

// Health check route
app.get("/api/health", (req, res) => {
    res.status(200).json({ 
        success: true, 
        message: "API is running..." 
    });
});

// Database pool status route
app.get("/api/db-status", async (req, res) => {
    res.status(200).json({
        success: true,
        pool: {
            total: pool.totalCount,
            idle: pool.idleCount,
            waiting: pool.waitingCount
        }
    });
});

export default app;