
import { Request, Response, NextFunction } from 'express';
import { z, ZodError } from 'zod';
import { ErrorDto, ApiFieldErrorDto } from '../types/dtos';

export const validate = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const fieldErrors: ApiFieldErrorDto[] = error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
          rejectedValue: err.path.reduce((obj: any, key) => obj?.[key], req.body)?.toString() || null,
        }));

        const errorResponse: ErrorDto = {
          success: false,
          statusCode: 400,
          message: 'Validation failed',
          errors: fieldErrors,
          errorCode: 'VALIDATION_ERROR',
          timestamp: new Date().toISOString(),
          path: req.path,
        };

        res.status(400).json(errorResponse);
        return;
      }

      const errorResponse: ErrorDto = {
        success: false,
        statusCode: 500,
        message: 'Internal validation error',
        timestamp: new Date().toISOString(),
        path: req.path,
      };
      res.status(500).json(errorResponse);
      return;
    }
  };
};
