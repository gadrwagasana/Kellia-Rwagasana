import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { Role } from '@prisma/client';
import { AppError } from './errorHandler.js';

export interface AuthRequest extends Request {
  userId?: string;
  role?: Role;
}

const JWT_SECRET = process.env.JWT_SECRET ?? 'development-secret';

export function authenticate(req: AuthRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;

  if (!header?.startsWith('Bearer ')) {
    next(new AppError(401, 'Authentication token is required'));
    return;
  }

  const token = header.replace('Bearer ', '');
  const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; role: Role };
  req.userId = decoded.userId;
  req.role = decoded.role;
  next();
}

function requireRole(role: Role) {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (req.role !== role) {
      next(new AppError(403, `${role} access required`));
      return;
    }

    next();
  };
}

export const requireAdmin = requireRole(Role.ADMIN);
export const requireHost = requireRole(Role.HOST);
export const requireGuest = requireRole(Role.GUEST);
