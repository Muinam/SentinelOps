// setup.ts
// Is file ka kaam: har test se pehle/baad ki safai: jest-dom ke matchers, fake fetch hatana, storage khali karna.

import "@testing-library/jest-dom/vitest"; // toBeInTheDocument jaise matchers
import { afterEach, beforeEach, vi } from "vitest";

beforeEach(() => {
  localStorage.clear(); // Pichle test ka connection/preferences na rahe
  sessionStorage.clear();
  document.title = "";
});

afterEach(() => {
  vi.unstubAllGlobals(); // Fake fetch hatao
  vi.useRealTimers(); // Fake timers hatao
});
