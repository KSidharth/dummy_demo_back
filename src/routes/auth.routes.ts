
import { Router, Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { validate } from '../middleware/validation';
import { managerLoginSchema, employeeLoginSchema } from '../validators/auth';
import { AuthTokenDto, ErrorDto } from '../types/dtos';

const router = Router();
const authService = new AuthService();

router.post('/manager/login', validate(managerLoginSchema), async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await authService.authenticateManager(email, password);

    if (!user) {
      const error: ErrorDto = {
        success: false,
        statusCode: 401,
        message: 'Invalid email or password',
        timestamp: new Date().toISOString(),
        path: req.path,
      };
      return res.status(401).json(error);
    }

    const token = authService.generateToken(user);

    const response: AuthTokenDto = {
      success: true,
      token,
      role: 'manager',
      email: user.email,
      message: 'Manager login successful',
    };

    return res.status(200).json(response);
  } catch (error) {
    const errorResponse: ErrorDto = {
      success: false,
      statusCode: 500,
      message: 'Internal server error during authentication',
      timestamp: new Date().toISOString(),
      path: req.path,
    };
    return res.status(500).json(errorResponse);
  }
});

router.post('/employee/login', validate(employeeLoginSchema), async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await authService.authenticateEmployee(email, password);

    if (!user) {
      const error: ErrorDto = {
        success: false,
        statusCode: 401,
        message: 'Invalid email or password',
        timestamp: new Date().toISOString(),
        path: req.path,
      };
      return res.status(401).json(error);
    }

    const token = authService.generateToken(user);

    const response: AuthTokenDto = {
      success: true,
      token,
      role: 'employee',
      email: user.email,
      message: 'Employee login successful',
    };

    return res.status(200).json(response);
  } catch (error) {
    const errorResponse: ErrorDto = {
      success: false,
      statusCode: 500,
      message: 'Internal server error during authentication',
      timestamp: new Date().toISOString(),
      path: req.path,
    };
    return res.status(500).json(errorResponse);
  }
});

export default router;
