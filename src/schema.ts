import { z } from 'zod'

export const PersonaSchema = z.object({
  schema_version: z.number().int().positive(),
  role: z.string().min(1),
  goals: z.array(z.string()).min(1),
  daily_workflow: z.array(z.string()).min(1),
  pain_points: z.array(z.string()).min(1),
  vocabulary: z.array(z.string()),
  tech_comfort: z.enum(['low', 'medium', 'high']),
  pet_peeves: z.array(z.string()),
  review_lens: z.array(z.string()).min(1),
}).strict()

export type PersonaProfile = z.infer<typeof PersonaSchema>
