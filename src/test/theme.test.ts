import { describe, expect, it } from "vitest";

import { parseThemeChoice, resolveTheme } from "@/lib/theme";

describe("theme choice", () => {
  it("follows the device setting by default", () => {
    expect(parseThemeChoice(null)).toBe("system");
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
  });

  it("keeps the visitor's own choice over the device setting", () => {
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });
});
