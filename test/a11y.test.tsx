import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { LanguageSwitcher, LanguageSwitcherPill, LocalePicker } from "@/registry/components";

/**
 * One axe pass per component and interaction state — the states where ARIA
 * appears: closed, popup open and filtering, and roving focus without a search
 * field. The `.dark` pass marks the dark-theme subtree the way the docs site
 * renders it.
 *
 * jsdom applies no stylesheet, so axe cannot compute a background behind the
 * text and the `color-contrast` rule would be meaningless; it is disabled here
 * and covered by the manual checks described in each component's docs
 * "Limitations" section.
 */
const AXE_OPTIONS = { rules: { "color-contrast": { enabled: false } } };

const locales = [{ code: "en" }, { code: "fr" }, { code: "ar" }];
const regions = ["IN", "US", "DE"];

describe("axe: LanguageSwitcher", () => {
  it("reports no violations when closed", async () => {
    const { container } = render(<LanguageSwitcher locales={locales} />);
    expect(await axe(container, AXE_OPTIONS)).toHaveNoViolations();
  });

  it("reports no violations with the popup open and filtering", async () => {
    const { container } = render(<LanguageSwitcher locales={locales} />);
    await userEvent.click(screen.getByRole("button", { name: /Current language/ }));
    await userEvent.type(screen.getByRole("combobox"), "ar");

    expect(await axe(container, AXE_OPTIONS)).toHaveNoViolations();
  });

  it("reports no violations with roving focus and no search field", async () => {
    const { container } = render(<LanguageSwitcher locales={locales} searchable={false} />);
    await userEvent.click(screen.getByRole("button", { name: /Current language/ }));

    expect(await axe(container, AXE_OPTIONS)).toHaveNoViolations();
  });

  it("reports no violations in the dark-theme subtree", async () => {
    const { container } = render(
      <div className="dark">
        <LanguageSwitcher locales={locales} />
      </div>,
    );
    expect(await axe(container, AXE_OPTIONS)).toHaveNoViolations();
  });
});

describe("axe: LanguageSwitcherPill", () => {
  it("reports no violations", async () => {
    const { container } = render(<LanguageSwitcherPill locales={locales} showFlags />);
    expect(await axe(container, AXE_OPTIONS)).toHaveNoViolations();
  });

  it("reports no violations in the dark-theme subtree", async () => {
    const { container } = render(
      <div className="dark">
        <LanguageSwitcherPill locales={locales} />
      </div>,
    );
    expect(await axe(container, AXE_OPTIONS)).toHaveNoViolations();
  });
});

describe("axe: LocalePicker", () => {
  it("reports no violations when closed", async () => {
    const { container } = render(<LocalePicker regions={regions} />);
    expect(await axe(container, AXE_OPTIONS)).toHaveNoViolations();
  });

  it("reports no violations with the popup open and filtering", async () => {
    const { container } = render(<LocalePicker regions={regions} />);
    await userEvent.click(screen.getByRole("button", { name: /Current region/ }));
    await userEvent.type(screen.getByRole("combobox"), "un");

    expect(await axe(container, AXE_OPTIONS)).toHaveNoViolations();
  });

  it("reports no violations in the dark-theme subtree", async () => {
    const { container } = render(
      <div className="dark">
        <LocalePicker regions={regions} />
      </div>,
    );
    expect(await axe(container, AXE_OPTIONS)).toHaveNoViolations();
  });
});
