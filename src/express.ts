// 88. Zod validation
import express from 'express';
import { BodySchema } from './validation';

const app = express();
app.use(express.json());

app.post('/signup', (req, res) => {
  const result = BodySchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: 'Invalid body', details: result.error.format() });
  }
  const { email, age } = result.data;
  res.json({ ok: true, email, age });
});

app.listen(3000);