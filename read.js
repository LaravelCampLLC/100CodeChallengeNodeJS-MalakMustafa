// Q. 93
const fs = require('fs').promises;
async function readFile(path) {
  return (await fs.readFile(path, 'utf8')).trim();
}
module.exports = { readFile };
