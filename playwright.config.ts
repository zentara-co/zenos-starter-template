import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  workers: 3,
  reporter: "list",
  use: { browserName: "chromium", reducedMotion: "reduce" },
  webServer: [
    {
      command: "pnpm --filter @zenos-starters/vite exec vite preview --port 45101 --strictPort",
      port: 45101,
    },
    { command: "pnpm --filter @zenos-starters/nextjs exec next start --port 45102", port: 45102 },
    {
      command: "pnpm --filter @zenos-starters/astro exec astro preview --port 45103 --ignore-lock",
      port: 45103,
    },
    {
      command: "pnpm --filter @zenos-starters/react-router start",
      port: 45104,
      env: { PORT: "45104" },
    },
    {
      command:
        "pnpm --filter @zenos-starters/tanstack-start exec vite preview --port 45105 --strictPort",
      port: 45105,
    },
  ],
});
