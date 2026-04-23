
import { db } from '../db/connection';
import { team } from '../db/schema';
import { eq } from 'drizzle-orm';
import { TeamDto } from '../types/dtos';

export class TeamService {
  async getAllTeams(): Promise<TeamDto[]> {
    const teams = await db.select().from(team).orderBy(team.name);
    return teams.map((t) => ({
      id: t.id,
      name: t.name,
    }));
  }

  async getTeamByName(name: string): Promise<TeamDto | null> {
    const [foundTeam] = await db
      .select()
      .from(team)
      .where(eq(team.name, name))
      .limit(1);

    if (!foundTeam) {
      return null;
    }

    return {
      id: foundTeam.id,
      name: foundTeam.name,
    };
  }
}
