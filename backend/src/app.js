import express from 'express';
import cors from 'cors';

import authRoutes from './routes/authRoutes.js';
import gmailRoutes from './routes/gmailRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

/**
 * Builds and configures the Express application (no listening here so it can be
 * imported by tests). The HTTP server is started in server.js.
 */
const app = express();

// Allow the configured frontend origin(s).
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

app.use(express.json());

// Health check.
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Feature routes.
app.use('/api/auth', authRoutes);
app.use('/api/gmail', gmailRoutes);
app.use('/api/applications', applicationRoutes);

// 404 + central error handler (must be last).
app.use(notFound);
app.use(errorHandler);

export default app;
