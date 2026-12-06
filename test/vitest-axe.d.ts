/**
 * `vitest-axe@0.1` augments the `Vi` namespace that older Vitest releases read
 * matcher types from — a no-op on Vitest 5 — and its `extend-expect` entry
 * registers nothing at runtime either. The setup file calls `expect.extend`
 * itself; this declares the matcher against Vitest 5's real `Assertion`
 * interface so `toHaveNoViolations()` typechecks.
 */
import type { AxeMatchers } from "vitest-axe";

declare module "vitest" {
  // Type parameters mirror Vitest's declaration; the members come from AxeMatchers.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-unused-vars
  interface Assertion<R extends void | Promise<void> = void, T = unknown> extends AxeMatchers {}
}
