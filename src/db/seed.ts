
import { db } from './connection';
import { project, team, manager, employee } from './schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

const PROJECTS = ['Project A', 'Project B', 'Project C', 'Project D'];
const TEAMS = ['Team A', 'Team B', 'Team C', 'Team D'];

export async function seedDatabase() {
  console.log('🌱 Starting database seed...');

  try {
    // Seed projects
    for (const projectName of PROJECTS) {
      const existing = await db.select().from(project).where(eq(project.name, projectName)).limit(1);
      if (existing.length === 0) {
        await db.insert(project).values({ name: projectName });
        console.log(`✓ Created project: ${projectName}`);
      }
    }

    // Seed teams
    for (const teamName of TEAMS) {
      const existing = await db.select().from(team).where(eq(team.name, teamName)).limit(1);
      if (existing.length === 0) {
        await db.insert(team).values({ name: teamName });
        console.log(`✓ Created team: ${teamName}`);
      }
    }

    // Seed a default manager for testing
    const managerEmail = 'manager@example.com';
    const existingManager = await db.select().from(manager).where(eq(manager.email, managerEmail)).limit(1);
    if (existingManager.length === 0) {
      const hashedPassword = await bcrypt.hash('password123', 10);
      await db.insert(manager).values({
        email: managerEmail,
        passwordHash: hashedPassword,
      });
      console.log(`✓ Created manager: ${managerEmail} (password: password123)`);
    }

    // Seed a default employee for testing
    const employeeEmail = 'employee@example.com';
    const existingEmployee = await db.select().from(employee).where(eq(employee.email, employeeEmail)).limit(1);
    if (existingEmployee.length === 0) {
      const hashedPassword = await bcrypt.hash('password123', 10);
      await db.insert(employee).values({
        email: employeeEmail,
        passwordHash: hashedPassword,
      });
      console.log(`✓ Created employee: ${employeeEmail} (password: password123)`);
    }

    console.log('✅ Database seed completed successfully');
  } catch (error) {
    console.error('❌ Database seed failed:', error);
    throw error;
  }
}
