export type ThemeChoice = "light" | "dark" | "system";

export const THEME_STORAGE_KEY = "vexora-theme";

/** Which look to show: the visitor's own choice, or the device setting when they chose "system". */
export function resolveTheme(choice: ThemeChoice, deviceIsDark: boolean): "light" | "dark" {
  if (choice === "system") return deviceIsDark ? "dark" : "light";
  return choice;
}

export function parseThemeChoice(value: string | null | undefined): ThemeChoice {
  return value === "light" || value === "dark" ? value : "system";
}

/** Runs in the page head before first paint so the right look shows without a flash. */
export const THEME_INIT_SCRIPT = `(function(){try{var c=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});var d=c==="dark"||(c!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;
