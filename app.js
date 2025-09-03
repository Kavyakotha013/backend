require('dotenv').config();
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import analysisRoutes from './routes/uploadRoutes.js';
import { connectDB } from './database.js';
import analysisRoutes from './analysis.js';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Load environment variables from .env file
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to the database
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api', analysisRoutes);

app.get('/', (req, res) => {
  res.send('AI Medical Analyzer Backend is running!');
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
