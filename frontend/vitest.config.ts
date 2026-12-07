// vitest.config.ts
// Is file ka kaam: tests (npm test) ki settings. Vite ki dev/build settings alag file (vite.config.ts) me hain.

import { defineConfig } from "vitest/config"; // Vitest ka config helper

export default defineConfig({
  test: {
    environment: "jsdom", // Browser jaisa fake environment
    globals: true, // describe/it/expect ko import kiye bina use karne ke liye
    setupFiles: ["./tests/setup.ts"], // Har test se pehle chalne wali file
    include: ["tests/**/*.test.{ts,tsx}"], // Kaunsi files tests hain
    exclude: ["tests/contract/**", "node_modules/**"], // Contract tests alag chalte hain (live backend chahiye)
    css: false, // Tests me CSS ki zaroorat nahi
  },
});
