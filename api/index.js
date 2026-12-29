import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import path from 'path';
import userRouter from './routes/user.route.js';
import authRouter from './routes/auth.route.js';
import updateRouter from './routes/update.route.js';
import listingRouter from './routes/listing.route.js';

dotenv.config();

const app = express();
const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);

// Allow the deployed Vercel frontend to call this API and receive auth cookies.
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin.replace(/\/$/, ''))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.use('/uploads', express.static(path.resolve('uploads')));
app.use('/listingImages', express.static(path.resolve('listingImages')));
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (req, res) => res.status(200).json({ success: true, message: 'API is running' }));
app.use('/api/user', userRouter);
app.use('/api/auth', authRouter);
app.use('/api/update', updateRouter);
app.use('/api/listing', listingRouter);

app.use((err, req, res, next) => {
  console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`, err);
  const statusCode = err.statusCode || 500;
  const message = statusCode === 500 ? 'Internal server error. Check backend logs and environment variables.' : (err.message || 'Request failed');
  return res.status(statusCode).json({ success: false, statusCode, message });
});

const requiredEnv = ['MONGO', 'JWT_SECRET'];
const missingEnv = requiredEnv.filter((key) => !process.env[key]);
if (missingEnv.length) {
  console.error(`Missing required environment variable(s): ${missingEnv.join(', ')}`);
  process.exit(1);
}

try {
  await mongoose.connect(process.env.MONGO);
  console.log('Connected to MongoDB');
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => console.log(`Server running on port ${port}`));
} catch (error) {
  console.error('Backend startup failed: MongoDB connection error.', error);
  process.exit(1);
}
