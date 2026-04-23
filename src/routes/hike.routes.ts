
import { Router, Request, Response } from 'express';
import { HikeService } from '../services/hike.service';
import { authenticate, requireRole } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { hikeSubmissionSchema } from '../validators/hikes';
import { HikeSubmissionResultDto, HikeRetrievalResponseDto, ErrorDto } from '../types/dtos';

const router = Router();
const hikeService = new HikeService();

router.post('/', authenticate, requireRole('manager'), validate(hikeSubmissionSchema), async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      const error: ErrorDto = {
        success: false,
        statusCode: 401,
        message: 'Authentication required',
        timestamp: new Date().toISOString(),
        path: req.path,
      };
      return res.status(401).json(error);
    }

    const result = await hikeService.submitHikeData(req.body, req.user.id);

    const response: HikeSubmissionResultDto = {
      success: true,
      message: 'Hike data submitted and statistics computed successfully',
      recordId: result.recordId,
      project: req.body.project,
      team: req.body.team,
      statistics: result.statistics,
      createdAt: result.createdAt,
    };

    return res.status(201).json(response);
  } catch (error) {
    console.error('[POST /hikes] Error:', error);
    if (error instanceof Error) {
      if (error.message.includes('not found')) {
        const errorResponse: ErrorDto = {
          success: false,
          statusCode: 400,
          message: error.message,
          errorCode: 'INVALID_PROJECT_OR_TEAM',
          timestamp: new Date().toISOString(),
          path: req.path,
        };
        return res.status(400).json(errorResponse);
      }

      if (error.message.includes('AI response')) {
        const errorResponse: ErrorDto = {
          success: false,
          statusCode: 502,
          message: 'Failed to compute statistics from AI agent',
          errorCode: 'AI_SERVICE_ERROR',
          timestamp: new Date().toISOString(),
          path: req.path,
        };
        return res.status(502).json(errorResponse);
      }
    }

    const errorResponse: ErrorDto = {
      success: false,
      statusCode: 500,
      message: 'Failed to submit hike data',
      timestamp: new Date().toISOString(),
      path: req.path,
    };
    return res.status(500).json(errorResponse);
  }
});

router.get('/', authenticate, requireRole('employee'), async (req: Request, res: Response) => {
  try {
    const { project, team } = req.query;

    if (!project || typeof project !== 'string') {
      const error: ErrorDto = {
        success: false,
        statusCode: 400,
        message: 'Project query parameter is required',
        timestamp: new Date().toISOString(),
        path: req.path,
      };
      return res.status(400).json(error);
    }

    if (!team || typeof team !== 'string') {
      const error: ErrorDto = {
        success: false,
        statusCode: 400,
        message: 'Team query parameter is required',
        timestamp: new Date().toISOString(),
        path: req.path,
      };
      return res.status(400).json(error);
    }

    const records = await hikeService.getHikeData(project, team);

    const response: HikeRetrievalResponseDto = {
      success: true,
      data: records,
      count: records.length,
      message: records.length > 0 ? 'Hike data retrieved successfully' : 'No records found',
    };

    return res.status(200).json(response);
  } catch (error) {
    if (error instanceof Error && error.message.includes('not found')) {
      const errorResponse: ErrorDto = {
        success: false,
        statusCode: 404,
        message: error.message,
        errorCode: 'RESOURCE_NOT_FOUND',
        timestamp: new Date().toISOString(),
        path: req.path,
      };
      return res.status(404).json(errorResponse);
    }

    const errorResponse: ErrorDto = {
      success: false,
      statusCode: 500,
      message: 'Failed to retrieve hike data',
      timestamp: new Date().toISOString(),
      path: req.path,
    };
    return res.status(500).json(errorResponse);
  }
});

export default router;
