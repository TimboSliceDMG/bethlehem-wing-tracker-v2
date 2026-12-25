import { z } from 'zod';
import type { HeatLevel, WingStyle } from '../types/wing';

const WING_STYLES = [
  'Bone-In',
  'Boneless',
  'Naked',
  'Breaded',
  'Smoked',
  'Char-Grilled',
  'Whole Wing',
] as const satisfies readonly WingStyle[];

export const zipCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{5}$/, 'Enter a valid 5-digit US ZIP code.');

export const wingChecklistSchema = z.object({
  blueCheese: z.boolean(),
  celery: z.boolean(),
  flatsDrums: z.boolean(),
  staysCrispy: z.boolean(),
  evenSauce: z.boolean(),
  worthDrive: z.boolean(),
});

export const reviewSubmissionSchema = z.object({
  spotId: z.string().trim().min(1, 'Spot ID is required.'),
  author: z
    .string()
    .trim()
    .max(60, 'Name must be 60 characters or fewer.')
    .transform((value) => value || 'Local Wing Scout'),
  crispiness: z.number().min(1, 'Crispiness must be between 1 and 10.').max(10),
  sauceHeat: z.number().min(1, 'Sauce & Heat must be between 1 and 10.').max(10),
  value: z.number().min(1, 'Value must be between 1 and 10.').max(10),
  heatLevel: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]).transform(
    (value): HeatLevel => value
  ),
  favoriteSauce: z
    .string()
    .trim()
    .max(80, 'Sauce name must be 80 characters or fewer.')
    .transform((value) => value || 'Classic Buffalo'),
  style: z.enum(WING_STYLES),
  note: z
    .string()
    .trim()
    .max(1000, 'Review note must be 1000 characters or fewer.')
    .transform((value) => value || 'Solid wings!'),
  checklist: wingChecklistSchema,
  photoDataUrl: z.string().optional(),
});

export type ReviewSubmissionInput = z.input<typeof reviewSubmissionSchema>;
export type ReviewSubmissionValidated = z.output<typeof reviewSubmissionSchema>;
