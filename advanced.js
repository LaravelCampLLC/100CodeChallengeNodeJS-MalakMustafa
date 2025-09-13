// 71. Streams: transform
const { Transform, pipeline } = require('stream');

const upper = new Transform({
  transform(chunk, encoding, callback) {
    try {
      const out = chunk.toString().toUpperCase();
      callback(null, Buffer.from(out));
    } catch (err) {
      callback(err);
    }
  }
});

pipeline(process.stdin, upper, process.stdout, (err) => {
  if (err) console.error('Pipeline failed:', err);
});

// 72. Streams: CSV parse
const readline = require('readline');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: false });
rl.on('line', line => {
  const trimmed = line.trim();
  if (!trimmed) return;
  const [name, age] = trimmed.split(',').map(s => s.trim());
  const obj = { name: name || null, age: age ? Number(age) : null };
  console.log(JSON.stringify(obj));
});

// 73. Buffer & encoding
const base64 = 'SGVsbG8gV29ybGQ=';
const utf8 = Buffer.from(base64, 'base64').toString('utf8');
console.log('UTF8:', utf8);

const backToBase64 = Buffer.from(utf8, 'utf8').toString('base64');
console.log('Base64:', backToBase64);

// 74. Cluster
const cluster = require('cluster');
const http = require('http');
const os = require('os');

const numCPUs = os.cpus().length;
if (cluster.isPrimary) {
  console.log(`Primary PID ${process.pid}. Forking ${numCPUs} workers...`);
  for (let i = 0; i < numCPUs; i++) {
    const w = cluster.fork();
    console.log('Forked worker PID:', w.process.pid);
  }

  cluster.on('exit', (worker, code, signal) => {
    console.log(`Worker ${worker.process.pid} died. code=${code} signal=${signal}`);
    });
} else {
  http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end(`Hello from worker ${process.pid}\n`);
  }).listen(3000, () => {
    console.log(`Worker ${process.pid} listening on 3000`);
  });
}

// 75. Child process exec
const { exec } = require('child_process');

const cmd = process.platform === 'win32' ? 'dir' : 'ls -la';

exec(cmd, (err, stdout, stderr) => {
  if (err) {
    console.error('exec error:', err);
    return;
  }
  console.log('stdout length:', Buffer.byteLength(stdout, 'utf8'));
});

// 76. Child process spawn
const { spawn } = require('child_process');

const child = spawn(process.execPath, ['-v']);

child.stdout.pipe(process.stdout);
child.stderr.pipe(process.stderr);

child.on('close', code => {
  console.log('child exited with code', code);
});

// 77. Worker Threads
const { Worker } = require('worker_threads');
const path = require('path');

const worker = new Worker(path.resolve(__dirname, 'worker.js'));

worker.on('message', msg => console.log('Fib result:', msg));
worker.on('error', err => console.error('Worker error:', err));
worker.on('exit', code => console.log('Worker exited with code', code));
worker.postMessage(35);

// 78. MessageChannel
const { MessageChannel } = require('worker_threads');

const msgWorker = new Worker(path.resolve(__dirname, 'worker-msg.js'));
const { port1, port2 } = new MessageChannel();

msgWorker.postMessage(port2, [port2]);

port1.on('message', msg => console.log('From worker via port1:', msg));

port1.postMessage('hello from main');

// 79. Perf hooks
const { performance, PerformanceObserver } = require('perf_hooks');

const obs = new PerformanceObserver(list => {
  for (const entry of list.getEntries()) {
    console.log(`${entry.name}: ${entry.duration} ms`);
  }
});
obs.observe({ entryTypes: ['measure'], buffered: true });

async function asyncOp() {
  return new Promise(resolve => setTimeout(resolve, 200));
}

(async () => {
  performance.mark('start-async');
  await asyncOp();
  performance.mark('end-async');

  performance.measure('asyncOp', 'start-async', 'end-async');
})();