// Q.78
const { parentPort } = require('worker_threads');
if (parentPort) {
  parentPort.once('message', port => {
    if (!port) return;

    port.on('message', data => {
      console.log('Worker received via port2:', data);
      port.postMessage(`Worker echo: ${data}`);
    });
  });
}
