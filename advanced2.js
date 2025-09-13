// 80. Caching: memory
const express = require('express');
const app = express();

const cache = {};

function cacheMiddleware(req, res, next) {
  if (req.method !== 'GET') return next();
  const key = req.originalUrl;
  const entry = cache[key];
  if (entry && entry.expires > Date.now()) {
    return res.json(entry.value);
  }
  const originalJson = res.json.bind(res);
  res.json = (body) => {
    cache[key] = { value: body, expires: Date.now() + 5000 }; // 5s
    return originalJson(body);
  };
  next();
}

app.use(cacheMiddleware);

app.get('/data', (req, res) => {
  setTimeout(() => {
    res.json({ timestamp: Date.now(), random: Math.random() });
  }, 300); 
});

app.listen(3300, () => console.log('Server on 3300'));

// 81. Caching: Redis
const { createClient } = require('redis');
const memory = {};

function cacheMiddleware(req, res, next) {
  if (req.method !== 'GET') return next();
  const key = req.originalUrl;
  const entry = memory[key];
  if (entry && entry.expires > Date.now()) return res.json(entry.value);

  const originalJson = res.json.bind(res);
  res.json = (body) => {
    memory[key] = { value: body, expires: Date.now() + 5000 };
    return originalJson(body);
  };
  next();
}

app.use(cacheMiddleware);

const client = createClient({
  socket: {
    host: '127.0.0.1',
    port: 6379
  }
});
client.on('error', (err) => console.error('Redis Client Error', err));

(async () => {
  await client.connect();

  app.get('/posts', async (req, res) => {
    const key = 'posts';
    let cached = await client.get(key);

    if (cached) {
      console.log('Redis cache hit');
      return res.json(JSON.parse(cached));
    }

    console.log('Redis cache miss');
    const posts = [
      { id: 1, title: 'Hello Redis' },
      { id: 2, title: 'Cache Example' },
    ];

    await client.setEx(key, 60, JSON.stringify(posts)); // TTL 60s
    res.json(posts);
  });

  app.listen(3300, () => console.log(`Server running on port 3300`));
})();

// 82. Queue (BullMQ)
const { Queue, Worker } = require('bullmq');
const connection = { host: '127.0.0.1', port: 6379 };

const emailQueue = new Queue('email', { connection });

async function enqueueEmail(to, subject, body) {
  await emailQueue.add('email:send', { to, subject, body });
}

const worker = new Worker('email', async job => {
  if (job.name === 'email:send') {
    console.log('Sending email to', job.data.to);
    return { ok: true };
  }
}, { connection, concurrency: 5 });

(async () => {
  await enqueueEmail('a@example.com', 'Hi', 'Hello A');
  await enqueueEmail('b@example.com', 'Hi', 'Hello B');
})();

// 83. Microservice HTTP
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

// Service B - server
app.get('/sum', (req, res) => {
  const a = Number(req.query.a);
  const b = Number(req.query.b);
  if (isNaN(a) || isNaN(b)) return res.status(400).json({ error: 'Invalid numbers' });

  res.json({ result: a + b });
});

app.listen(3000, () => {
  console.log(`Service B running on port 3000`);
});

// Service A - client
async function fetchWithRetries(url, options = {}, retries = 3, delay = 500) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, options);
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      return await res.json();
    } catch (err) {
      console.log(`Attempt ${i + 1} failed:`, err.message);
      if (i === retries - 1) throw err;
      await new Promise(r => setTimeout(r, delay));
    }
  }
}

async function sumOnServiceB(a, b) {
  const url = `http://localhost:3000/sum?a=${a}&b=${b}`;
  const result = await fetchWithRetries(url, {}, 3, 500);
  console.log('Result from Service B:', result);
}

setTimeout(() => {
  sumOnServiceB(5, 7).catch(err => console.error('Failed to call Service B:', err));
}, 2000);

// 84. GraphQL (Apollo)
const { ApolloServer } = require('@apollo/server');
const { startStandaloneServer } = require('@apollo/server/standalone');

const typeDefs = `
  type Query {
    hello: String
  }
`;

const resolvers = {
  Query: {
    hello: () => 'Hello', 
  },
};

const server = new ApolloServer({
  typeDefs,
  resolvers,
});

async function startServer() {
  const { url } = await startStandaloneServer(server, {
    listen: { port: 4000 },
  });
  console.log(` Server ready at ${url}`);
}

startServer();
