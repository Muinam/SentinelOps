// vitest.contract.config.ts
// Is file ka kaam: "contract tests" ki settings. Ye tests ASLI chalte hue backend se baat karte hain
// (npm run test:contract) taake pata chale frontend ke types backend ke JSON se match karte hain.

import { defineConfig } from "vitest/config"; // Config helper

export default defineConfig({
  test: {
    environment: "node", // Browser nahi chahiye, sirf fetch
    include: ["tests/contract/**/*.test.ts"], // Sirf contract tests
    testTimeout: 20000, // Network calls ke liye 20 second
  },
});
