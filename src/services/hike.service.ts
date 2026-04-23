
import { db } from '../db/connection';
import { hikesData } from '../db/schema';
import { eq, and } from 'drizzle-orm';
import { HikeSubmissionRequestDto, HikeRecordDto, HikeStatisticsDto } from '../types/dtos';
import { AIService } from './ai.service';
import { ProjectService } from './project.service';
import { TeamService } from './team.service';

export class HikeService {
  private aiService: AIService;
  private projectService: ProjectService;
  private teamService: TeamService;

  constructor() {
    this.aiService = new AIService();
    this.projectService = new ProjectService();
    this.teamService = new TeamService();
  }

  async submitHikeData(
    data: HikeSubmissionRequestDto,
    managerId: number
  ): Promise<{ recordId: number; statistics: HikeStatisticsDto; createdAt: string }> {
    const projectRecord = await this.projectService.getProjectByName(data.project);
    if (!projectRecord) {
      throw new Error(`Project not found: ${data.project}`);
    }

    const teamRecord = await this.teamService.getTeamByName(data.team);
    if (!teamRecord) {
      throw new Error(`Team not found: ${data.team}`);
    }

    const hikeValues = [
      data.hike_of_employee_1,
      data.hike_of_employee_2,
      data.hike_of_employee_3,
      data.hike_of_employee_4,
      data.hike_of_employee_5,
      data.hike_of_employee_6,
      data.hike_of_employee_7,
      data.hike_of_employee_8,
      data.hike_of_employee_9,
      data.hike_of_employee_10,
    ];

    const statistics = await this.aiService.computeHikeStatistics(data.project, data.team, hikeValues);

    const [insertedRecord] = await db
      .insert(hikesData)
      .values({
        projectId: projectRecord.id,
        teamId: teamRecord.id,
        managerId,
        hikeOfEmployee1: data.hike_of_employee_1.toString(),
        hikeOfEmployee2: data.hike_of_employee_2.toString(),
        hikeOfEmployee3: data.hike_of_employee_3.toString(),
        hikeOfEmployee4: data.hike_of_employee_4.toString(),
        hikeOfEmployee5: data.hike_of_employee_5.toString(),
        hikeOfEmployee6: data.hike_of_employee_6.toString(),
        hikeOfEmployee7: data.hike_of_employee_7.toString(),
        hikeOfEmployee8: data.hike_of_employee_8.toString(),
        hikeOfEmployee9: data.hike_of_employee_9.toString(),
        hikeOfEmployee10: data.hike_of_employee_10.toString(),
        highestHike: statistics.highest_hike.toString(),
        lowestHike: statistics.lowest_hike.toString(),
        hikeAverage: statistics.hike_average.toString(),
      })
      .returning();

    return {
      recordId: insertedRecord.id,
      statistics,
      createdAt: insertedRecord.createdAt.toISOString(),
    };
  }

  async getHikeData(projectName: string, teamName: string): Promise<HikeRecordDto[]> {
    const projectRecord = await this.projectService.getProjectByName(projectName);
    if (!projectRecord) {
      throw new Error(`Project not found: ${projectName}`);
    }

    const teamRecord = await this.teamService.getTeamByName(teamName);
    if (!teamRecord) {
      throw new Error(`Team not found: ${teamName}`);
    }

    const records = await db
      .select()
      .from(hikesData)
      .where(and(eq(hikesData.projectId, projectRecord.id), eq(hikesData.teamId, teamRecord.id)));

    return records.map((record) => ({
      id: record.id,
      hike_of_employee_1: parseFloat(record.hikeOfEmployee1),
      hike_of_employee_2: parseFloat(record.hikeOfEmployee2),
      hike_of_employee_3: parseFloat(record.hikeOfEmployee3),
      hike_of_employee_4: parseFloat(record.hikeOfEmployee4),
      hike_of_employee_5: parseFloat(record.hikeOfEmployee5),
      hike_of_employee_6: parseFloat(record.hikeOfEmployee6),
      hike_of_employee_7: parseFloat(record.hikeOfEmployee7),
      hike_of_employee_8: parseFloat(record.hikeOfEmployee8),
      hike_of_employee_9: parseFloat(record.hikeOfEmployee9),
      hike_of_employee_10: parseFloat(record.hikeOfEmployee10),
      highest_hike: parseFloat(record.highestHike),
      lowest_hike: parseFloat(record.lowestHike),
      hike_average: parseFloat(record.hikeAverage),
      created_at: record.createdAt.toISOString(),
    }));
  }
}
