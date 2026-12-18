import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const dir = (name: string) => fileURLToPath(new URL(`./src/${name}`, import.meta.url));

export default defineConfig({
  base: '/Planner/',
  plugins: [react()],
  resolve: {
    alias: {
      '@app': dir('app'),
      '@core': dir('core'),
      '@shared': dir('shared'),
      '@features': dir('features'),
      '@infrastructure': dir('infrastructure'),
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test-setup.ts'],
  },
});
