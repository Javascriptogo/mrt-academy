import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      '@mrt/io-bus': path.resolve(__dirname, 'packages/io-bus/src/index.ts'),
      '@mrt/plc-engine': path.resolve(__dirname, 'packages/plc-engine/src/index.ts'),
      '@mrt/robot-engine': path.resolve(__dirname, 'packages/robot-engine/src/index.ts'),
    },
  },
  test: {
    environment: 'node',
    include: ['packages/**/*.test.ts'],
  },
});
