import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { config } from './config.js';
import { UserModel } from './models.js';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
  };
}

export function generateToken(payload: { userId: string; email: string }): string {
  return jwt.sign(payload, config.JWT_SECRET, { expiresIn: '30d' });
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication token required' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, config.JWT_SECRET) as { userId: string; email: string };
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export async function ensureDefaultAdminUser() {
  const count = await UserModel.count();
  if (count === 0) {
    const defaultEmail = 'admin@privategallery.com';
    const defaultPassword = 'admin123';
    const passwordHash = await bcrypt.hash(defaultPassword, 10);
    await UserModel.create({
      email: defaultEmail,
      passwordHash,
      name: 'Gallery Owner',
    });
    console.log(`[AUTH] Auto-created default owner account: ${defaultEmail} / ${defaultPassword}`);
  }
}
