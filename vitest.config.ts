import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    // Use jsdom for DOM testing
    environment: 'jsdom',

    // Setup file for test utilities
    setupFiles: ['./test/setup.ts'],

    // Enable global test utilities (describe, it, expect)
    globals: true,

    // Include test files
    include: ['**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],

    // Exclude node_modules, dist, and e2e (Playwright tests)
    exclude: ['node_modules', 'dist', 'supabase/functions/**', 'e2e/**'],

    // Coverage configuration
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/**',
        'dist/**',
        'supabase/**',
        '**/*.d.ts',
        '**/*.config.*',
        '**/test/**',
      ],
    },

    // Reporter
    reporters: ['verbose'],
  },

  // Resolve aliases (same as vite.config.ts)
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
      '@/components': path.resolve(__dirname, './components'),
      '@/context': path.resolve(__dirname, './context'),
      '@/hooks': path.resolve(__dirname, './hooks'),
      '@/pages': path.resolve(__dirname, './pages'),
      '@/types': path.resolve(__dirname, './types'),
      '@/utils': path.resolve(__dirname, './utils'),
      '@/providers': path.resolve(__dirname, './providers'),
    },
  },
});
