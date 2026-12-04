import "@testing-library/jest-dom/vitest";
import { MotionGlobalConfig } from "motion/react";
import { expect } from "vitest";
import * as axeMatchers from "vitest-axe/matchers";

// `vitest-axe`'s `extend-expect` entry is an empty file in 0.1.0, so the
// `toHaveNoViolations` matcher is registered by hand here.
expect.extend(axeMatchers);

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver = ResizeObserverMock;

// Animations would hold closed popups in the DOM while they fade out; tests
// assert on the settled state.
MotionGlobalConfig.skipAnimations = true;
