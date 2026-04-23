
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { ErrorDto } from '../types/dtos';

interface JwtPayload {
  id: number;
  email: string;
  role: 'manager' | 'employee';
}

export const authenticate = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const error: ErrorDto = {
        success: false,
        statusCode: 401,
        message: 'Authentication required. Please provide a valid token.',
        timestamp: new Date().toISOString(),
        path: req.path,
      };
      res.status(401).json(error);
      return;
    }

    const token = authHeader.substring(7);

    try {
      const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
      req.user = {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role,
      };
      next();
    } catch (jwtError) {
      const error: ErrorDto = {
        success: false,
        statusCode: 401,
        message: 'Invalid or expired token',
        timestamp: new Date().toISOString(),
        path: req.path,
      };
      res.status(401).json(error);
      return;
    }
  } catch (error) {
    const errorResponse: ErrorDto = {
      success: false,
      statusCode: 500,
      message: 'Authentication error',
      timestamp: new Date().toISOString(),
      path: req.path,
    };
    res.status(500).json(errorResponse);
    return;
  }
};

export const requireRole = (allowedRole: 'manager' | 'employee') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      const error: ErrorDto = {
        success: false,
        statusCode: 401,
        message: 'Authentication required',
        timestamp: new Date().toISOString(),
        path: req.path,
      };
      res.status(401).json(error);
      return;
    }

    if (req.user.role !== allowedRole) {
      const error: ErrorDto = {
        success: false,
        statusCode: 403,
        message: `Access forbidden. This endpoint requires ${allowedRole} role.`,
        timestamp: new Date().toISOString(),
        path: req.path,
      };
      res.status(403).json(error);
      return;
    }

    next();
  };
};
