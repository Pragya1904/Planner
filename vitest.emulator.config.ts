import { mergeConfig } from 'vite';
import { defineConfig } from 'vitest/config';
import base from './vite.config';

export default defineConfig({
  ...mergeConfig(base, {}),
  test: {
    environment: 'node',
    include: ['tests/emulator/**/*.test.ts'],
    fileParallelism: false,
  },
});
