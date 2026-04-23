
import { db } from '../db/connection';
import { project } from '../db/schema';
import { eq } from 'drizzle-orm';
import { ProjectDto } from '../types/dtos';

export class ProjectService {
  async getAllProjects(): Promise<ProjectDto[]> {
    const projects = await db.select().from(project).orderBy(project.name);
    return projects.map((p) => ({
      id: p.id,
      name: p.name,
    }));
  }

  async getProjectByName(name: string): Promise<ProjectDto | null> {
    const [foundProject] = await db
      .select()
      .from(project)
      .where(eq(project.name, name))
      .limit(1);

    if (!foundProject) {
      return null;
    }

    return {
      id: foundProject.id,
      name: foundProject.name,
    };
  }
}
