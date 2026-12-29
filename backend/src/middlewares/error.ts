import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { HttpError } from '../utils/http.js';
import { env } from '../config/env.js';

export function notFound(_req: Request, _res: Response, next: NextFunction) {
  next(new HttpError(404, 'Không tìm thấy tài nguyên'));
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) return res.status(err.status).json({ message: err.message });
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: 'Dữ liệu không hợp lệ',
      errors: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    });
  }
  const e = err as { name?: string; code?: number; message?: string };
  if (e?.name === 'CastError') return res.status(400).json({ message: 'ID không hợp lệ' });
  if (e?.code === 11000) return res.status(409).json({ message: 'Dữ liệu đã tồn tại' });
  console.error(err);
  res.status(500).json({ message: env.isProd ? 'Lỗi máy chủ' : e?.message ?? 'Lỗi máy chủ' });
}
