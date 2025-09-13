// Q. 88
import { z } from 'zod';

export const BodySchema = z.object({
  email: z.string().email(),
  age: z.number().int().min(0),
});
export type BodyType = z.infer<typeof BodySchema>;
