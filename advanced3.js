// 85. GraphQL mutation
const express = require('express');
const { ApolloServer } = require('apollo-server-express');
const { typeDefs, resolvers } = require('./schema');

async function start() {
  const app = express();
  const server = new ApolloServer({ typeDefs, resolvers });
  await server.start();
  server.applyMiddleware({ app, path: '/graphql' });
  app.listen(4400, () => console.log('Server + GraphQL on http://localhost:4400/graphql'));
}
start();

// 87. TS + Node config
/* To sole this questoin we want to change module in tsconfig to ES2022
"module": "ES2022" */

// 89. Feature flags
const { isNewHome } = require('./feature');
const app2 = express();

app2.get('/', (req, res) => {
  if (isNewHome) {
    return res.send('This is the NEW home page (feature ON).');
  }
  res.send('Standard home page.');
});

app2.listen(3000, () => console.log('Listening on port 3000'));

// 90. OpenAPI (Swagger)
const swaggerUi = require('swagger-ui-express');
const openapi = {
  openapi: '3.0.0',
  info: { title: 'API', version: '1.0.0' },
  paths: {
    '/health': {
      get: {
        responses: { '200': { description: 'OK' } }
      }
    }
  }
};

app2.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi));
app2.get('/health', (req, res) => res.json({ ok: true }));

// 94. Debugging
/* To run node with inspector we use this command --> node --inspect-brk=9229 dist/app.js
and to set a breakpoint with vs code we need to write in the .vscode/launch.json -->
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "attach",
      "name": "Attach to Node",
      "port": 9229,
      "restart": true,
      "protocol": "inspector",
      "skipFiles": ["<node_internals>/**"]
    }
  ]
}
*/

// 95. PM2
/* To setup PM2 we use this command --> npm i -g pm2
To start app with PM2 cluster mode (max) we use this command --> pm2 start dist/app.js -i max --name my-app
To do zero-downtime reload we use this command --> pm2 reload my-app*/

// 97. Helmet & Security headers
const helmet = require('helmet');

app2.use(helmet());
app2.get('/test', (req, res) => res.send('ok'));

// 98. Input size limit
app2.use(express.json({ limit: '100kb' }));

app2.post('/data', (req, res) => res.json({ received: true }));

// 99. Rate limit with Redis
const { allowRequest } = require('./rateLimiter');
const app = express();

app.use(async (req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress;
  const ok = await allowRequest(ip);
  if (!ok) return res.status(429).json({ error: 'Too many requests' });
  next();
});

app.get('/', (req, res) => res.send('ok'));
app.listen(4000);

// 100. Blue/Green deploy concept
/* At the first we run the two node app in the two different servers
then we sent all the requests to the first app (old version), and sent some requests to second app (new version) to test 
after ensure eveything in the second app is alright we can change the load balancer and the requests to the second app.*/