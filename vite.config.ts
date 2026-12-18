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
    include: ['src/**/*.test.{ts,tsx}', 'relay/**/*.test.ts'],
    setupFiles: ['./src/test-setup.ts'],
    coverage: {
      include: ['src/**/*.{ts,tsx}'],
      // Firebase adapters and wiring are exercised by the emulator and end-to-end jobs.
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/infrastructure/firebase/**',
        'src/app/composition.ts',
        'src/main.tsx',
        'src/test-utils.tsx',
      ],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});
