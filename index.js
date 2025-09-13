// 1. Print & CLI args
const args = process.argv.slice(2); 
console.log("Hello" + (args.length ? "-" + args.join("-") : ""));

// 2. CommonJS export
const sum = require('./math.js');
console.log("The add function using commonJS is " +sum.add(3, 4));

// 4. process.env
const http = require("http");
const PORT = process.env.PORT || 3000;
const server = http.createServer((request, response) =>{
    response.write("New server")
    console.log("Server is running");
    response.end();
})
server.listen(3000, () => {
    console.log("Server is listening on port " +PORT);
})

// 5. Event loop order #1
// the order is A E D C B


// 6. Event loop order #2
// This code "setImmediate(()=>console.log('after-read'))" should place inside the readFile function 

// 7. fs readFile vs readFileSync
const {readFileSync} = require("fs"); // sync function
const syncFunc = readFileSync("./docs/data.txt");
console.log("The bytes count using sync function is "+syncFunc.length);

const {readFile} = require("fs"); // async function
readFile("./docs/data.txt", (err, result) =>{
    if(err)
        console.log(err);
    else
        console.log("The bytes count using async function is "+result.length);
})

// 8. fs write & append
const fs = require("fs");
fs.appendFile("./docs/out.txt", " World ", (err) =>{
    if(err)
        console.log(err);
    else
        console.log("File written successfully");
});

// 9. fs/promises
const promise = require("fs/promises");
async function writeJson() {
  const data = { ok: true };

  try {
    await promise.writeFile("result.json", JSON.stringify(data, null, 2));
    console.log("File JSON written successfully!");
  } catch (err) {
    console.error("Error writing file:", err);
  }
}
writeJson();

// 10. path.join
const path = require("path");
const fullPath = path.join(__dirname, "assets", "img", "logo.png");
console.log(fullPath);

// 11. url parsing
const { URL } = require("url");
const myUrl = new URL("https://example.com/api?x=10&y=test");

const x = myUrl.searchParams.get("x");
const y = myUrl.searchParams.get("y");

console.log("x =", x);
console.log("y =", y);

// 12. EventEmitter basics
const EventEmitter = require("events");
const emitter = new EventEmitter();
let count = 0;

emitter.on('ping', () => {
  count++;
  console.log("ping received:", count);
});

emitter.emit('ping');
emitter.emit('ping');

// 13. Remove listener
const eventEmitter = require("events");
const listener = new eventEmitter();

function log1() {
  console.log("log1");
}
function log2() {
  console.log("log2");
}
listener.on("logs", log1);
listener.on("logs", log2);

listener.removeListener("logs", log2);
listener.emit("logs"); 

// 31. Callbacks → Promises
const pro = require("fs").promises;

async function main() {
  try {
    const data = await pro.readFile("./docs/out.txt");
    console.log(data.length);
  } catch (e) {
    console.error(e);
  }
}
main();

// 32. Promise.all
async function promiseAll() {
  const [a, b] = await Promise.all([
    pro.readFile("./docs/copy.txt"),
    pro.readFile("./docs/input.txt")
  ]);
  console.log("Total bytes:", a.length + b.length);
}
promiseAll();

// 33. Race vs AllSettled
/* Race --> display the first promise either correct or not
AllSettled --> save all the promises result in the array then display the results in on time */

// 34. Error handling
function safe(fn) {
  return async (...args) => {
    try {
      const data = await fn(...args);
      return [null, data];
    } catch (err) {
      return [err, null];
    }
  };
}
safe();

// 35. Retry
async function retry(fn, times) {
  let lastError;
  for (let i = 0; i < times; i++) {
    try {
      return await fn();
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError;
}

// 36. HTTP JSON server (core)
const server2 = http.createServer((req, res) => {
  if (req.method === "POST" && req.url === "/sum") {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
    });
    req.on("end", () => {
      const { a, b } = JSON.parse(body);
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ sum: a + b }));
    });
  } else {
    res.statusCode = 404;
    res.end("Not Found");
  }
});

server2.listen(2000, () => console.log("Server running on port 3000"));

// 37. Query params
const url = require('url');
const server3 = http.createServer((req, res) => {
  if (req.method === "GET" && req.url.startsWith("/greet")) {
    const query = url.parse(req.url, true).query;
    console.log(`${query.name || "Guest"}`)
    res.end(`Hello, ${query.name || "Guest"}`);
  } else {
    res.statusCode = 404;
    res.end("Not Found");
  }
});
server3.listen(3003, () => console.log("Server running on port 3003"));

// 38. Middleware concept (manual)
function runMiddlewares(middlewares, req, res) {
  let i = 0;
  function next() {
    const fn = middlewares[i++];
    if (fn) fn(req, res, next);
  }
  next();
}
const middlewares = [
  (req, res, next) => { console.log("mw1"); next(); },
  (req, res, next) => { console.log("mw2"); next(); },
  (req, res) => { res.end("done"); }
];

const server4 = http.createServer((req, res) => runMiddlewares(middlewares, req, res));
server4.listen(3004, () => console.log("Server running on port 3004"));

// 39. Express: basic app
const express = require("express");
const app = express();
app.get("/", (req, res) => res.send("OK"));

// 40. Express: params
app.get("/users/:id", (req, res) => {
  res.json({ id: Number(req.params.id) });
});

// 41. Express: middleware
app.use(async (req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.url} - ${duration}ms`);
  });
  next();
});

// 42. Express: error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: err.message });
});
app.listen(3005, () => console.log("Server running on port 3005"));

// 43. Express: validation
const app2 = express();
app2.use(express.json());
app2.post("/users", (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }
  res.json({ message: "User created", email });
});
app2.listen(3051, () => console.log("Server running on port 3051"));

// 44. Express: Static
app.use("/static", express.static("public"));

// 45. Express: Templating
const app3 = express();
app3.set("view engine", "ejs");
app3.get("/", (req, res) => {
  res.render("server", { title: "Home" });
});
app3.listen(3052, () => console.log("Server running on port 3052"));

// 46. Express: CRUD
let todos = [];
let idCounter = 1;

const app4 = express();
app4.get("/todos", (req, res) => res.json(todos));
app4.post("/todos", (req, res) => {
  const { text } = req.body;
  const todo = { id: idCounter++, text };
  todos.push(todo);
  res.status(201).json(todo);
});
app4.put("/todos/:id", (req, res) => {
  const todo = todos.find(t => t.id == req.params.id);
  if (!todo) return res.status(404).json({ message: "Not found" });
  todo.text = req.body.text;
  res.json(todo);
});
app4.delete("/todos/:id", (req, res) => {
  todos = todos.filter(t => t.id != req.params.id);
  res.status(204).send();
});
app4.listen(3053, () => console.log("Server running on port 3053"));