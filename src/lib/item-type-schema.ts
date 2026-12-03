import { z } from 'zod';

export const itemTypeSchema = z.object({
  name: z.string().trim().min(2).max(40),
  default_price: z.number().int().min(0).max(1000000),
  is_jersey: z.boolean(),
  needs_kit: z.boolean(),
  active: z.boolean(),
});