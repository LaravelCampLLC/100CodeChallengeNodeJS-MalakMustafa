// Q.77
const { parentPort } = require('worker_threads');

function fib(n) {
  if (n <= 1) return n;
  return fib(n - 1) + fib(n - 2);
}

if (parentPort) {
  parentPort.on('message', n => {
    const result = fib(n);
    parentPort.postMessage({ n, result });
  });
}
