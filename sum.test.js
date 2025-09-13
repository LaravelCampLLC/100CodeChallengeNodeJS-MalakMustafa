// 91. Testing: Jest unit
const sum = require('./sum');

test('sum of 5 + 3 should be 8', () => {
  expect(sum(5, 3)).toBe(8);
});