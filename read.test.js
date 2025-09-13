// 93. Mocking
jest.mock('fs', () => ({
  promises: {
    readFile: jest.fn().mockResolvedValue('hello')
  }
}));

const { readFile } = require('./read');

test('mocks fs.readFile to return hello', async () => {
  const content = await readFile('/any/path');
  expect(content).toBe('hello');
});
