const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    await prisma.user.deleteMany();
    await prisma.user.createMany({
      data: [
        { email: 'test1@example.com' },
        { email: 'test2@example.com' },
        { email: 'test3@example.com' },
        { email: 'test@gmail.com' }
      ]
    });
    console.log('Users created:');

    // 55. Prisma: query
    const users = await prisma.user.findMany({
        where: {
       email: { endsWith: "@example.com" }
      }
    });
    console.log("Users that have @example.com in there email: ", users)
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await prisma.$disconnect();
  }
}
main();

// 57. Security: sanitize
const express = require('express');
const sanitizeHtml = require('sanitize-html');
const app = express();

app.get('/echo', (req, res) => {
    const name = req.query.name || '';
    const safeName = sanitizeHtml(name);
    res.send(`Hello, ${safeName}`);
});

app.listen(3000, () => {
    console.log(`Server running on port 3000`);
});

// 58. Rate limiting
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60, 
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);
app.get('/', (req, res) => {
  res.send('Hello, world!');
});

// 59. Cookie & Session
const cookieParser = require('cookie-parser');
app.use(cookieParser('mySecretKey'));

app.get('/set-cookie', (req, res) => {
    res.cookie('sid', '123', { signed: true, httpOnly: true });
    res.send('Signed cookie set!');
});

app.get('/read-cookie', (req, res) => {
    const sid = req.signedCookies.sid;
    res.send(`Signed cookie value: ${sid}`);
});

// 60. JWT login
const jwt = require('jsonwebtoken');
const SECRET = 'myJwtSecret';

app.post('/login', express.json(), (req, res) => {
    const { username, password } = req.body;
    if(username === 'admin' && password === '1234') {
        const token = jwt.sign({ userId: 1 }, SECRET, { algorithm: 'HS256', expiresIn: '1h' });
        res.json({ token });
    } else {
        res.status(401).send('Invalid credentials');
    }
});

// 61. JWT verify middleware
function verifyJWT(req, res, next) {
    const authHeader = req.headers['authorization'];
    if(!authHeader) return res.sendStatus(401);
    const token = authHeader.split(' ')[1];
    jwt.verify(token, SECRET, (err, payload) => {
        if(err) return res.sendStatus(403);
        req.user = payload;
        next();
    });
}
app.get('/protected', verifyJWT, (req, res) => {
    res.send(`Hello user ${req.user.userId}`);
});

// 62. Password hashing
const bcrypt = require('bcrypt');
app.use(express.json());

app.post('/hash-password', async (req, res) => {
    const { password } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    res.json({ hashed });
});

app.post('/verify-password', async (req, res) => {
    const { password, hash } = req.body;
    const match = await bcrypt.compare(password, hash);
    res.json({ match });
});

// 63. CSRF concept
/* CSRF exploits stored cookies to send unauthorized requests.
 Mitigation: CSRF token verification is performed on every sensitive request.*/

// 64. CORS
const cors = require('cors');

app.use(cors({ origin: 'https://app.example.com' }));
app.get('/', (req, res) => res.send('CORS enabled for https://app.example.com'));

// 65. File upload
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

app.post('/upload', upload.single('avatar'), (req, res) => {
    res.send(`File uploaded: ${req.file.originalname}`);
});

// 66. WebSocket (ws)
const http = require('http');
const WebSocket = require('ws');

const server = http.createServer();
const wss = new WebSocket.Server({ server });

wss.on('connection', ws => {
    ws.on('message', message => {
        ws.send(`server: ${message}`);
    });
});
server.listen(8080, () => console.log('WebSocket server running on port 8080'));

// 67. Socket.IO
const { Server } = require('socket.io');
const app2 = express();
const serverIO = http.createServer(app2);
const io = new Server(serverIO);

io.on('connection', socket => {
    socket.join('room1');
    socket.to('room1').emit('message', 'Hello room1!');
});
serverIO.listen(4000, () => console.log('Socket.IO server running on PORT 4000'));

// 68. Config per env
const dotenv = require('dotenv');
dotenv.config();

const env = process.env.NODE_ENV;
if(!['dev','test','prod'].includes(env)) {
    throw new Error('NODE_ENV must be dev/test/prod');
}
console.log(`Running in ${env}`);

// 69. Logger
const winston = require('winston');
require('winston-daily-rotate-file');

const transport = new winston.transports.DailyRotateFile({
    filename: 'logs/%DATE%.log',
    datePattern: 'YYYY-MM-DD',
    json: true
});

const logger = winston.createLogger({
    level: 'info',
    format: winston.format.json(),
    transports: [transport]
});

logger.info('Server started');
console.log('Logger configured');

// 70. Graceful shutdown
const db = { close: async () => console.log('DB closed') };
const app3 = express();
const dbServer = app3.listen(3030, () => console.log(`Server running on port 3030`));

process.on('SIGINT', async () => {
    console.log('Shutting down...');
    dbServer.close(() => console.log('HTTP server closed'));
    await db.close();
    process.exit(0);
});
