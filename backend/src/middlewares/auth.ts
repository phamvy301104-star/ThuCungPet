import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { HttpError } from '../utils/http.js';
import type { AuthPayload, Role } from '../types/index.js';

function readToken(req: Request): string | null {
  const header = req.headers.authorization;
  return header?.startsWith('Bearer ') ? header.slice(7) : null;
}

/** The token only proves who the user is. The role is read from the database so a demotion takes effect at once. */
async function currentUser(token: string): Promise<AuthPayload | null> {
  let id: string;
  try {
    id = (jwt.verify(token, env.jwtSecret) as AuthPayload).id;
  } catch {
    return null;
  }
  const user = await User.findById(id).select('role').lean();
  return user && { id, role: user.role as Role };
}

export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  const token = readToken(req);
  if (!token) throw new HttpError(401, 'Bạn cần đăng nhập');
  const auth = await currentUser(token);
  if (!auth) throw new HttpError(401, 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn');
  req.auth = auth;
  next();
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const token = readToken(req);
  // An invalid token is treated as anonymous.
  if (token) req.auth = (await currentUser(token)) ?? undefined;
  next();
}

export function authorize(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.auth || !roles.includes(req.auth.role)) throw new HttpError(403, 'Bạn không có quyền thực hiện');
    next();
  };
}
