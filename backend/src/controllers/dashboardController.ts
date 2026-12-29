import type { Request, Response } from 'express';
import * as dashboard from '../services/dashboardService.js';

export const overview = async (req: Request, res: Response) => res.json(await dashboard.overview(req.auth!.role, req.auth!.id));

export const revenueChart = async (req: Request, res: Response) =>
  res.json(await dashboard.revenueChart(req.query.range === '7d' ? '7d' : '6m'));

export const serviceDistribution = async (_req: Request, res: Response) => res.json(await dashboard.serviceDistribution());

export const todaySchedule = async (req: Request, res: Response) => res.json(await dashboard.todaySchedule(req.auth!.role, req.auth!.id));

export const recentOrders = async (req: Request, res: Response) => {
  const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 5));
  res.json(await dashboard.recentOrders(req.auth!.role, req.auth!.id, limit));
};

export const productStats = async (_req: Request, res: Response) => res.json(await dashboard.productStats());

export const petsSummary = async (req: Request, res: Response) => res.json(await dashboard.petsSummary(req.auth!.role, req.auth!.id));

export const reports = async (_req: Request, res: Response) => res.json(await dashboard.reports());

export const activity = async (_req: Request, res: Response) => res.json(await dashboard.activity());

export const notifications = async (req: Request, res: Response) => res.json(await dashboard.notifications(req.auth!.role, req.auth!.id));
