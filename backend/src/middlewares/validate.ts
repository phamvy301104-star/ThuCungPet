import type { Request, Response, NextFunction } from 'express';
import type { ZodType } from 'zod';

export const validate =
  (schema: ZodType, source: 'body' | 'query' = 'body') =>
  (req: Request, _res: Response, next: NextFunction) => {
    const parsed = schema.parse(req[source]);
    if (source === 'body') req.body = parsed;
    next();
  };
