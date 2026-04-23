
import { Router, Request, Response } from 'express';
import { ProjectService } from '../services/project.service';
import { authenticate } from '../middleware/auth';
import { ProjectListDto, ErrorDto } from '../types/dtos';

const router = Router();
const projectService = new ProjectService();

router.get('/', authenticate, async (req: Request, res: Response) => {
  try {
    const projects = await projectService.getAllProjects();

    const response: ProjectListDto = {
      success: true,
      data: projects,
      count: projects.length,
    };

    return res.status(200).json(response);
  } catch (error) {
    const errorResponse: ErrorDto = {
      success: false,
      statusCode: 500,
      message: 'Failed to retrieve projects',
      timestamp: new Date().toISOString(),
      path: req.path,
    };
    return res.status(500).json(errorResponse);
  }
});

export default router;
