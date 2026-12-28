const { defineConfig } = require('vitest/config');

module.exports = defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['./tests/setup.js'],
    globalSetup: ['./tests/scripts/reset-test-db.js'],
    globals: true,
    fileParallelism: false,
    clearMocks: true,
    restoreMocks: true
  }
});