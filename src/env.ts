// 96. Env config library
import express, { Request, Response } from 'express';
import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  PORT: z.string().transform(Number).optional().default(3000),
  FEATURE_NEW_HOME: z.string().optional().default('false'),
});

const env = envSchema.parse(process.env);

const app = express();

app.get('/', (req: Request, res: Response) => {
  if (env.FEATURE_NEW_HOME === 'true') {
    res.send('Welcome to the NEW Home!');
  } else {
    res.send('Welcome to the old Home!');
  }
});

app.listen(env.PORT, () => {
  console.log(`Server running on http://localhost:${env.PORT}`);
});
