import { Router } from 'express';
import { appState } from '@state/appState';

export const dashboardRouter = Router();

dashboardRouter.get('/dashboard', (_req, res) => {
  res.json(appState.getPayload());
});

dashboardRouter.get('/logs', (_req, res) => {
  const limit = Number(_req.query.limit ?? 50);
  res.json({ logs: appState.getLogs(limit) });
});

dashboardRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});


