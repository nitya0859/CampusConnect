import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import api from './routes/api.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());
app.get('/', (_req, res) => res.send('CampusConnect API is running'));
app.use('/api', api);
app.use((err, _req, res, _next) => res.status(500).json({ message: err.message || 'Server error' }));
const PORT = process.env.PORT || 5000;
try {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB connected');
  app.listen(PORT, () => console.log(`CampusConnect API: http://localhost:${PORT}`));
} catch (error) { console.error('Database connection failed:', error.message); process.exit(1); }
