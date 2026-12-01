import { defineConfig } from '@playwright/test'
import base from './playwright.config'

export default defineConfig({
  ...base,
  fullyParallel: false,
  workers: 1,
  testMatch: 'supabase-outage.spec.ts',
  testIgnore: [],
  webServer: {
    ...base.webServer,
    command: 'node scripts/serve-supabase-outage.mjs',
    url: 'http://127.0.0.1:3100',
    reuseExistingServer: false,
  },
})
