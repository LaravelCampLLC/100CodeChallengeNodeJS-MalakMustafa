// 14. HTTP server (core)
const http = require("http");
const coreServer = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ status: "ok" }));
});

coreServer.listen(3000, () => {
  console.log("Server is running on port 3000");
});

// 15. HTTP routing (core)
const server = http.createServer((req, res) => {
  if (req.url === "/hello" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Hello ");
  } else {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end(" Not Found");
  }
});
server.listen(4000, () => {
    console.log("server is running on port 4000");
});

// 16. Stream readable
const fs = require("fs");
const readline = require("readline");

async function countLines() {
  const stream = fs.createReadStream("./docs/input.txt");
  const rl = readline.createInterface({ input: stream });

  let lines = 0;
  for await (const line of rl) {
    lines++;
  }
  console.log("Number of lines:", lines);
}
countLines();

// 17. Stream pipe
const bigFile = require("fs");
const zlib = require("zlib");

const input = bigFile.createReadStream("./docs/big.txt");
const output = bigFile.createWriteStream("./docs/big.txt.gz");
input.pipe(zlib.createGzip()).pipe(output);

console.log("Compressing file");

// 18. Backpressure
const backpressure = require("fs");
const readable = backpressure.createReadStream("./docs/big.txt");
const writable = backpressure.createWriteStream("./docs/copy.txt");

readable.on("data", (chunk) => {
  const canWrite = writable.write(chunk);
  if (!canWrite) {
    readable.pause();
    writable.once("drain", () => readable.resume());
  }
});
readable.on("end", () => {
  writable.end();
  console.log("Copy finished!");
});

// 19. Timers
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function run() {
  console.log("Start");
  await delay(2000); 
  console.log("After 2 seconds");
}
run();

// 21. Semantic versioning
/* ^1.2.3 --> Allows any newer minor/patch but keeps major.
~1.2.3 --> Allows any newer patch but keeps minor
Example: if we have three versions 2.0.0, 2.2.4, 1.2.4
In the ^1.2.3: accept 1.2.4, and in the ~1.2.3: accept 2.2.4 and 1.2.4*/

// 22. npx
// command: npx cowsay "Node!"

// 23. OS info
const os = require('os');
console.log(os.platform()); 
console.log(os.cpus().length); 
console.log(Math.round(os.totalmem()/1024/1024));

// 24. Console timing
const file = require('fs');
console.time('read');
file.readFile('task.jpg', (err, data) => {
  if (err) throw err;
  console.timeEnd('read');
});

// 25. Buffer basics
const buf = Buffer.from('Hello World', 'utf8');
console.log("Hello World in hex is: "+buf.toString('hex'));

// 26. Buffer.concat
const a = Buffer.from('Hello');
const b = Buffer.from('World');
const c = Buffer.concat([a, b]); 
console.log(c.toString()); 


