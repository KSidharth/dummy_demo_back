
import { z } from 'zod';

const hikeValueSchema = z
  .number({ invalid_type_error: 'Hike value must be a number' })
  .min(0, 'Hike value must be at least 0')
  .max(50, 'Hike value must not exceed 50');

export const hikeSubmissionSchema = z.object({
  project: z.string().min(1, 'Project is required'),
  team: z.string().min(1, 'Team is required'),
  hike_of_employee_1: hikeValueSchema,
  hike_of_employee_2: hikeValueSchema,
  hike_of_employee_3: hikeValueSchema,
  hike_of_employee_4: hikeValueSchema,
  hike_of_employee_5: hikeValueSchema,
  hike_of_employee_6: hikeValueSchema,
  hike_of_employee_7: hikeValueSchema,
  hike_of_employee_8: hikeValueSchema,
  hike_of_employee_9: hikeValueSchema,
  hike_of_employee_10: hikeValueSchema,
});

export const hikeRetrievalQuerySchema = z.object({
  project: z.string().min(1, 'Project parameter is required'),
  team: z.string().min(1, 'Team parameter is required'),
});
