import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';
import { variants } from './tests/e2e/variants.ts';

const edge = ['/Applications/Microsoft Edge.app', '/opt/microsoft/msedge', 'C:/Program Files (x86)/Microsoft/Edge'].some((p) => existsSync(p));
if (!edge && !process.env.TEST_WORKER_INDEX) console.log('Microsoft Edge is not installed here, so its tests are skipped. It shares its engine with Chrome.');

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: [['line']],
  outputDir: 'test-results',
  timeout: 15_000,
  expect: { timeout: 4_000 },
  workers: '75%',
  use: { baseURL: process.env.BASE_URL ?? 'http://localhost:4321' },
  // Serves the built site, and the copies with settings filled in. Run `npm run build` and `npm run build:variants` first.
  webServer: [
    { command: 'npm run preview -- --port 4321', url: 'http://localhost:4321/', reuseExistingServer: true },
    ...Object.entries(variants).map(([name, { port }]) => ({ command: `node tests/e2e/variants.ts serve ${name}`, url: `http://localhost:${port}/`, reuseExistingServer: true })),
  ],
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] } },
    { name: 'mobile-safari', use: { ...devices['iPhone 15'] } },
    ...(edge ? [{ name: 'edge', use: { ...devices['Desktop Edge'], channel: 'msedge' } }] : []),
  ],
});
