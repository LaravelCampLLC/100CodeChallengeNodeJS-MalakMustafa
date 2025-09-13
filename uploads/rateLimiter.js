// Q. 99
const Redis = require('ioredis');
const redis = new Redis();

const BURST = 10;
const RATE = 1; 

// Lua script: keys[1]=key, ARGV[1]=now (seconds), ARGV[2]=rate, ARGV[3]=burst
const lua = `
local key = KEYS[1]
local now = tonumber(ARGV[1])
local rate = tonumber(ARGV[2])
local burst = tonumber(ARGV[3])

local data = redis.call('HMGET', key, 'tokens', 'last')
local tokens = tonumber(data[1]) or burst
local last = tonumber(data[2]) or now

local elapsed = math.max(0, now - last)
local add = elapsed * rate
tokens = math.min(burst, tokens + add)

if tokens < 1 then
  -- update last and tokens and deny
  redis.call('HMSET', key, 'tokens', tokens, 'last', now)
  redis.call('EXPIRE', key, 3600)
  return 0
else
  tokens = tokens - 1
  redis.call('HMSET', key, 'tokens', tokens, 'last', now)
  redis.call('EXPIRE', key, 3600)
  return 1
end
`;

async function allowRequest(ip) {
  const key = `rb:${ip}`;
  const now = Math.floor(Date.now() / 1000);
  const allowed = await redis.eval(lua, 1, key, now, RATE, BURST);
  return allowed === 1;
}

module.exports = { allowRequest };
