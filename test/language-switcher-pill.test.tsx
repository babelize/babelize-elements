import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { LanguageSwitcherPill } from "@/registry/components";

const locales = [
  { code: "en", label: "English" },
  { code: "fr", label: "Français" },
  { code: "ar", label: "العربية", rtl: true },
];

describe("LanguageSwitcherPill", () => {
  it("renders all locales", () => {
    render(<LanguageSwitcherPill locales={locales} />);

    expect(screen.getByRole("radio", { name: "English" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Français" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "العربية" })).toBeInTheDocument();
  });

  it("selects the first locale by default", () => {
    render(<LanguageSwitcherPill locales={locales} />);

    expect(screen.getByRole("radio", { name: "English" })).toHaveAttribute("aria-checked", "true");

    expect(screen.getByRole("radio", { name: "Français" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
  });

  it("honours defaultLocale", () => {
    render(<LanguageSwitcherPill locales={locales} defaultLocale="fr" />);

    expect(screen.getByRole("radio", { name: "Français" })).toHaveAttribute("aria-checked", "true");
  });

  it("falls back to the first locale when the selected locale is unknown", () => {
    render(<LanguageSwitcherPill locales={locales} defaultLocale="unknown" />);

    const english = screen.getByRole("radio", { name: "English" });
    const french = screen.getByRole("radio", { name: "Français" });
    const arabic = screen.getByRole("radio", { name: "العربية" });

    expect(english).toHaveAttribute("aria-checked", "true");
    expect(english).toHaveAttribute("tabindex", "0");

    expect(french).toHaveAttribute("aria-checked", "false");
    expect(french).toHaveAttribute("tabindex", "-1");

    expect(arabic).toHaveAttribute("aria-checked", "false");
    expect(arabic).toHaveAttribute("tabindex", "-1");
  });

  it("calls onLocaleChange when a locale is selected", async () => {
    const onLocaleChange = vi.fn();

    render(<LanguageSwitcherPill locales={locales} onLocaleChange={onLocaleChange} />);

    await userEvent.click(screen.getByRole("radio", { name: "Français" }));

    expect(onLocaleChange).toHaveBeenCalledTimes(1);
    expect(onLocaleChange).toHaveBeenCalledWith("fr");
  });

  it("supports controlled mode", async () => {
    function Harness() {
      const [locale, setLocale] = React.useState("en");

      return (
        <>
          <button type="button" onClick={() => setLocale("fr")}>
            set fr
          </button>

          <LanguageSwitcherPill locales={locales} locale={locale} />
        </>
      );
    }

    render(<Harness />);

    expect(screen.getByRole("radio", { name: "English" })).toHaveAttribute("aria-checked", "true");

    await userEvent.click(screen.getByRole("button", { name: "set fr" }));

    expect(screen.getByRole("radio", { name: "Français" })).toHaveAttribute("aria-checked", "true");
  });

  it("forwards a ref to the root element", () => {
    const ref = React.createRef<HTMLDivElement>();

    render(<LanguageSwitcherPill locales={locales} ref={ref} />);

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it("passes unknown props through to the root element", () => {
    render(<LanguageSwitcherPill locales={locales} data-testid="language-switcher-pill" />);

    expect(screen.getByTestId("language-switcher-pill")).toBeInTheDocument();
  });

  it("supports keyboard navigation", async () => {
    const user = userEvent.setup();

    render(<LanguageSwitcherPill locales={locales} />);

    const english = screen.getByRole("radio", { name: "English" });
    const french = screen.getByRole("radio", { name: "Français" });

    english.focus();

    await user.keyboard("{ArrowRight}");

    expect(french).toHaveFocus();
    expect(french).toHaveAttribute("aria-checked", "true");
  });

  it("reverses arrow navigation in RTL", async () => {
    const user = userEvent.setup();

    render(<LanguageSwitcherPill locales={locales} dir="rtl" defaultLocale="ar" />);

    const arabic = screen.getByRole("radio", { name: "العربية" });
    const french = screen.getByRole("radio", { name: "Français" });

    arabic.focus();

    await user.keyboard("{ArrowRight}");

    expect(french).toHaveFocus();
    expect(french).toHaveAttribute("aria-checked", "true");
  });

  it("supports Home and End keyboard navigation", async () => {
    const user = userEvent.setup();

    render(<LanguageSwitcherPill locales={locales} />);

    const english = screen.getByRole("radio", { name: "English" });
    const arabic = screen.getByRole("radio", { name: "العربية" });

    english.focus();

    await user.keyboard("{End}");

    expect(arabic).toHaveFocus();
    expect(arabic).toHaveAttribute("aria-checked", "true");

    await user.keyboard("{Home}");

    expect(english).toHaveFocus();
    expect(english).toHaveAttribute("aria-checked", "true");
  });

  it("applies the dir prop to the root element", () => {
    const { container, rerender } = render(<LanguageSwitcherPill locales={locales} dir="rtl" />);

    expect(container.firstElementChild).toHaveAttribute("dir", "rtl");

    rerender(<LanguageSwitcherPill locales={locales} dir="ltr" />);
    expect(container.firstElementChild).toHaveAttribute("dir", "ltr");
  });

  it("sets per-button dir attribute for RTL locales", () => {
    render(<LanguageSwitcherPill locales={locales} />);

    expect(screen.getByRole("radio", { name: "English" })).toHaveAttribute("dir", "ltr");
    expect(screen.getByRole("radio", { name: "العربية" })).toHaveAttribute("dir", "rtl");
  });

  it("does not flip container direction or oscillate when navigating to an RTL locale", async () => {
    const user = userEvent.setup();
    const demoLocales = [
      { code: "en", label: "English" },
      { code: "fr", label: "Français" },
      { code: "de", label: "Deutsch" },
      { code: "ja", label: "日本語" },
      { code: "ar", label: "العربية", rtl: true },
    ];

    const { container } = render(<LanguageSwitcherPill locales={demoLocales} defaultLocale="ja" />);

    const ja = screen.getByRole("radio", { name: "日本語" });
    const ar = screen.getByRole("radio", { name: "العربية" });
    const en = screen.getByRole("radio", { name: "English" });

    ja.focus();

    // ArrowRight from ja selects ar
    await user.keyboard("{ArrowRight}");
    expect(ar).toHaveFocus();
    expect(ar).toHaveAttribute("aria-checked", "true");
    expect(container.firstElementChild).not.toHaveAttribute("dir", "rtl");

    // Next ArrowRight wraps to en instead of oscillating back to ja
    await user.keyboard("{ArrowRight}");
    expect(en).toHaveFocus();
    expect(en).toHaveAttribute("aria-checked", "true");
  });

  it("renders flags without changing the accessible name", () => {
    render(<LanguageSwitcherPill locales={locales} showFlags />);

    const english = screen.getByRole("radio", { name: "English" });
    expect(english.textContent).toContain("\u{1F1FA}\u{1F1F8}");
  });

  it("disables every pill and ignores clicks when disabled", async () => {
    const onLocaleChange = vi.fn();

    render(<LanguageSwitcherPill locales={locales} disabled onLocaleChange={onLocaleChange} />);

    const french = screen.getByRole("radio", { name: "Français" });
    expect(french).toBeDisabled();
    expect(screen.getByRole("radiogroup")).toHaveAttribute("aria-disabled", "true");

    await userEvent.click(french);
    expect(onLocaleChange).not.toHaveBeenCalled();
  });

  it("renders one indicator inside the selected pill", async () => {
    render(<LanguageSwitcherPill locales={locales} />);

    const english = screen.getByRole("radio", { name: "English" });
    const french = screen.getByRole("radio", { name: "Français" });
    expect(english.querySelector('[data-slot="indicator"]')).not.toBeNull();

    await userEvent.click(french);

    expect(document.querySelectorAll('[data-slot="indicator"]')).toHaveLength(1);
    expect(french.querySelector('[data-slot="indicator"]')).not.toBeNull();
  });

  it("applies classNames slots and a custom group label", () => {
    render(
      <LanguageSwitcherPill
        locales={locales}
        aria-label="Site language"
        classNames={{ root: "root-x", item: "item-x", activeItem: "active-x", indicator: "ind-x" }}
      />,
    );

    const group = screen.getByRole("radiogroup", { name: "Site language" });
    expect(group).toHaveClass("root-x");
    const english = screen.getByRole("radio", { name: "English" });
    expect(english).toHaveClass("item-x", "active-x");
    expect(screen.getByRole("radio", { name: "Français" })).not.toHaveClass("active-x");
    expect(english.querySelector('[data-slot="indicator"]')).toHaveClass("ind-x");
  });
});

describe("LanguageSwitcherPill accessibility", () => {
  it("tags a pill with its locale only when the pill shows the bare code (issue #94)", () => {
    render(
      <LanguageSwitcherPill
        locales={[{ code: "de" }, { code: "fr", label: "Français" }, { code: "ar", rtl: true }]}
      />,
    );

    // No label: the pill shows the code, which is the locale's own tag.
    expect(screen.getByRole("radio", { name: "de" })).toHaveAttribute("lang", "de");
    expect(screen.getByRole("radio", { name: "ar" })).toHaveAttribute("lang", "ar");
    // Caller-supplied text: its language is the caller's business, so an
    // inherited `lang` must not claim otherwise.
    expect(screen.getByRole("radio", { name: "Français" })).not.toHaveAttribute("lang");
  });

  it("jumps to the pill matching a typed letter", async () => {
    const onLocaleChange = vi.fn();
    render(<LanguageSwitcherPill locales={locales} onLocaleChange={onLocaleChange} />);
    screen.getByRole("radio", { name: "English" }).focus();

    await userEvent.keyboard("f");

    expect(onLocaleChange).toHaveBeenCalledWith("fr");
    expect(screen.getByRole("radio", { name: "Français" })).toHaveFocus();
    expect(screen.getByRole("radio", { name: "Français" })).toHaveAttribute("aria-checked", "true");
  });

  it("cycles through pills sharing a first letter", async () => {
    // A repeated "e" is a cycle request, not the literal run "ee": English →
    // Estonian → Español → English.
    const shared = [
      { code: "en", label: "English" },
      { code: "et", label: "Estonian" },
      { code: "es", label: "Español" },
    ];
    render(<LanguageSwitcherPill locales={shared} />);
    screen.getByRole("radio", { name: "English" }).focus();

    await userEvent.keyboard("e");
    expect(screen.getByRole("radio", { name: "Estonian" })).toHaveFocus();
    await userEvent.keyboard("e");
    expect(screen.getByRole("radio", { name: "Español" })).toHaveFocus();
    await userEvent.keyboard("e");
    expect(screen.getByRole("radio", { name: "English" })).toHaveFocus();
  });

  it("keeps cycling when a later pill also starts with the repeated letter", async () => {
    // "Eesti" really does start with "ee", so a full-run match would pin the
    // selection there instead of advancing to Español.
    const shared = [
      { code: "en", label: "English" },
      { code: "et", label: "Eesti" },
      { code: "es", label: "Español" },
    ];
    render(<LanguageSwitcherPill locales={shared} />);
    screen.getByRole("radio", { name: "English" }).focus();

    await userEvent.keyboard("e");
    expect(screen.getByRole("radio", { name: "Eesti" })).toHaveFocus();
    await userEvent.keyboard("e");
    expect(screen.getByRole("radio", { name: "Español" })).toHaveFocus();
    await userEvent.keyboard("e");
    expect(screen.getByRole("radio", { name: "English" })).toHaveFocus();
  });

  it("cycles on a repeated letter even when case differs", async () => {
    // Shift+E must not turn the run into the mixed "eE", which would match
    // "Eesti" again instead of advancing to Español.
    const mixedCase = [
      { code: "en", label: "English" },
      { code: "et", label: "Eesti" },
      { code: "es", label: "Español" },
    ];
    render(<LanguageSwitcherPill locales={mixedCase} />);
    screen.getByRole("radio", { name: "English" }).focus();

    await userEvent.keyboard("e");
    expect(screen.getByRole("radio", { name: "Eesti" })).toHaveFocus();
    await userEvent.keyboard("E");
    expect(screen.getByRole("radio", { name: "Español" })).toHaveFocus();
  });

  it("matches a mixed run against the whole label", async () => {
    // "e" alone lands on Eesti; only the full run "es" reaches Español, so
    // the second key is load-bearing and cannot read as two cycle presses.
    render(
      <LanguageSwitcherPill
        locales={[
          { code: "en", label: "English" },
          { code: "et", label: "Eesti" },
          { code: "es", label: "Español" },
        ]}
      />,
    );
    screen.getByRole("radio", { name: "English" }).focus();

    await userEvent.keyboard("e");
    expect(screen.getByRole("radio", { name: "Eesti" })).toHaveFocus();
    await userEvent.keyboard("s");
    expect(screen.getByRole("radio", { name: "Español" })).toHaveFocus();
  });

  it("activates the focused pill with Space", async () => {
    const onLocaleChange = vi.fn();
    render(<LanguageSwitcherPill locales={locales} onLocaleChange={onLocaleChange} />);
    screen.getByRole("radio", { name: "Français" }).focus();

    await userEvent.keyboard(" ");

    expect(onLocaleChange).toHaveBeenCalledWith("fr");
  });
});
