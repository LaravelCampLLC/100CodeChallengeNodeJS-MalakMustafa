#!/usr/bin/env node 
// 3. ESM import
import { add } from './ESMMath.js';
console.log("The add function using ESM is " +add(3, 4));

// 27. Global __dirname in ESM
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
console.log("File Path is: "+__filename+ " and the directory path is: "+__dirname);

// 28. AbortController
import { setTimeout } from 'timers/promises';
const ac = new AbortController();

(async () => {
  const p = setTimeout(5000, 'done', { signal: ac.signal })
    .then(v => console.log('finished:', v))
    .catch(err => console.log('aborted:', err.name));
    
  setTimeout(1000).then(() => ac.abort());
})();

// 29. REPL
/* to inter in REPL we can write node
to check theversion --> process.version
to exit REPL --> exit then Enter OR
Ctrl+D (Unix/Windows) OR
Ctrl+C */

// 30. Small CLI
const args = process.argv.slice(2);
if (args[0] === '--upper' && args[1]) {
  console.log(args[1].toUpperCase());
} else {
  console.log('Usage: index.js --upper "text"');
}
