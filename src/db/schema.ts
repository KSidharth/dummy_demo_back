
import { pgTable, serial, varchar, numeric, timestamp, index, integer } from 'drizzle-orm/pg-core';

export const manager = pgTable(
  'manager',
  {
    id: serial('id').primaryKey(),
    email: varchar('email', { length: 255 }).notNull().unique(),
    passwordHash: varchar('password_hash', { length: 255 }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    emailIdx: index('idx_manager_email').on(table.email),
  })
);

export const employee = pgTable(
  'employee',
  {
    id: serial('id').primaryKey(),
    email: varchar('email', { length: 255 }).notNull().unique(),
    passwordHash: varchar('password_hash', { length: 255 }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    emailIdx: index('idx_employee_email').on(table.email),
  })
);

export const project = pgTable(
  'project',
  {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 100 }).notNull().unique(),
  },
  (table) => ({
    nameIdx: index('idx_project_name').on(table.name),
  })
);

export const team = pgTable(
  'team',
  {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 100 }).notNull().unique(),
  },
  (table) => ({
    nameIdx: index('idx_team_name').on(table.name),
  })
);

export const hikesData = pgTable(
  'hikes_data',
  {
    id: serial('id').primaryKey(),
    projectId: integer('project_id').notNull().references(() => project.id),
    teamId: integer('team_id').notNull().references(() => team.id),
    managerId: integer('manager_id').notNull().references(() => manager.id),
    hikeOfEmployee1: numeric('hike_of_employee_1', { precision: 5, scale: 2 }).notNull(),
    hikeOfEmployee2: numeric('hike_of_employee_2', { precision: 5, scale: 2 }).notNull(),
    hikeOfEmployee3: numeric('hike_of_employee_3', { precision: 5, scale: 2 }).notNull(),
    hikeOfEmployee4: numeric('hike_of_employee_4', { precision: 5, scale: 2 }).notNull(),
    hikeOfEmployee5: numeric('hike_of_employee_5', { precision: 5, scale: 2 }).notNull(),
    hikeOfEmployee6: numeric('hike_of_employee_6', { precision: 5, scale: 2 }).notNull(),
    hikeOfEmployee7: numeric('hike_of_employee_7', { precision: 5, scale: 2 }).notNull(),
    hikeOfEmployee8: numeric('hike_of_employee_8', { precision: 5, scale: 2 }).notNull(),
    hikeOfEmployee9: numeric('hike_of_employee_9', { precision: 5, scale: 2 }).notNull(),
    hikeOfEmployee10: numeric('hike_of_employee_10', { precision: 5, scale: 2 }).notNull(),
    highestHike: numeric('highest_hike', { precision: 5, scale: 2 }).notNull(),
    lowestHike: numeric('lowest_hike', { precision: 5, scale: 2 }).notNull(),
    hikeAverage: numeric('hike_average', { precision: 6, scale: 2 }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    projectIdx: index('idx_hikes_data_project_id').on(table.projectId),
    teamIdx: index('idx_hikes_data_team_id').on(table.teamId),
    projectTeamIdx: index('idx_hikes_data_project_team').on(table.projectId, table.teamId),
    managerIdx: index('idx_hikes_data_manager_id').on(table.managerId),
    createdAtIdx: index('idx_hikes_data_created_at').on(table.createdAt),
  })
);
