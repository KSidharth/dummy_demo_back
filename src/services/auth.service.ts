
import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { db } from '../db/connection';
import { manager, employee } from '../db/schema';
import { eq } from 'drizzle-orm';
import { env } from '../config/env';

export class AuthService {
  async authenticateManager(email: string, password: string): Promise<{ id: number; email: string; role: 'manager' } | null> {
    const [user] = await db.select().from(manager).where(eq(manager.email, email)).limit(1);

    if (!user) {
      return null;
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      role: 'manager',
    };
  }

  async authenticateEmployee(email: string, password: string): Promise<{ id: number; email: string; role: 'employee' } | null> {
    const [user] = await db.select().from(employee).where(eq(employee.email, email)).limit(1);

    if (!user) {
      return null;
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      role: 'employee',
    };
  }

  generateToken(payload: { id: number; email: string; role: 'manager' | 'employee' }): string {
    const options: SignOptions = {
      expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
    };
    return jwt.sign(payload, env.JWT_SECRET, options);
  }
}
