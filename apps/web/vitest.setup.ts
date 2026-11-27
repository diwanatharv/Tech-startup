import "@testing-library/jest-dom/vitest";
import { toHaveNoViolations } from "jest-axe";
import { expect, vi } from "vitest";

// Silence Plausible in tests.
vi.stubGlobal("plausible", vi.fn());

expect.extend(toHaveNoViolations);
