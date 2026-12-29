import type { Request, Response, NextFunction } from 'express';

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export interface Paged {
  page: number;
  limit: number;
  skip: number;
}

export function parsePaging(query: Request['query'], defaultLimit = 12): Paged {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(60, Math.max(1, Number(query.limit) || defaultLimit));
  return { page, limit, skip: (page - 1) * limit };
}

export function pagedResult<T>(items: T[], total: number, p: Paged) {
  return { items, total, page: p.page, limit: p.limit, pages: Math.max(1, Math.ceil(total / p.limit)) };
}

export function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function param(req: Request, name: string): string {
  const v = req.params[name];
  return Array.isArray(v) ? v[0] : (v as string);
}

export type Handler = (req: Request, res: Response, next: NextFunction) => unknown;
