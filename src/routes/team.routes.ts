
import { Router, Request, Response } from 'express';
import { TeamService } from '../services/team.service';
import { authenticate } from '../middleware/auth';
import { TeamListDto, ErrorDto } from '../types/dtos';

const router = Router();
const teamService = new TeamService();

router.get('/', authenticate, async (req: Request, res: Response) => {
  try {
    const teams = await teamService.getAllTeams();

    const response: TeamListDto = {
      success: true,
      data: teams,
      count: teams.length,
    };

    return res.status(200).json(response);
  } catch (error) {
    const errorResponse: ErrorDto = {
      success: false,
      statusCode: 500,
      message: 'Failed to retrieve teams',
      timestamp: new Date().toISOString(),
      path: req.path,
    };
    return res.status(500).json(errorResponse);
  }
});

export default router;
