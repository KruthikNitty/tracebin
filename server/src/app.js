import express from 'express';
import cors from 'cors';
import auth from './routes/auth.js';
import projects from './routes/projects.js';
import issues from './routes/issues.js';
import ingest from './routes/ingest.js';
import { requireUser, errorHandler } from './middleware.js';

export function createApp() {
  const app = express();
  app.use(cors({ origin: process.env.CLIENT_ORIGIN }));
  app.use(express.json({ limit: '50kb' }));
  app.use('/api/auth', auth);
  app.use('/api/events', ingest);
  app.use('/api/projects', requireUser, projects);
  app.use('/api/issues', requireUser, issues);
  app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
  app.use(errorHandler);
  return app;
}
