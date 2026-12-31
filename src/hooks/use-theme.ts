import { useCallback, useEffect, useState } from "react";

import { parseThemeChoice, resolveTheme, THEME_STORAGE_KEY, type ThemeChoice } from "@/lib/theme";

const CHANGE_EVENT = "vexora-theme-change";
const DEVICE_QUERY = "(prefers-color-scheme: dark)";

function readChoice(): ThemeChoice {
  try {
    return parseThemeChoice(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return "system";
  }
}

function apply(choice: ThemeChoice) {
  const dark = resolveTheme(choice, window.matchMedia(DEVICE_QUERY).matches) === "dark";
  document.documentElement.classList.toggle("dark", dark);
}

export function useTheme() {
  const [choice, setChoiceState] = useState<ThemeChoice>("system");

  useEffect(() => {
    setChoiceState(readChoice());
    const media = window.matchMedia(DEVICE_QUERY);
    const onDeviceChange = () => apply(readChoice());
    const onStorage = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY) return;
      const next = readChoice();
      setChoiceState(next);
      apply(next);
    };
    const onLocalChange = () => setChoiceState(readChoice());
    media.addEventListener("change", onDeviceChange);
    window.addEventListener("storage", onStorage);
    window.addEventListener(CHANGE_EVENT, onLocalChange);
    return () => {
      media.removeEventListener("change", onDeviceChange);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(CHANGE_EVENT, onLocalChange);
    };
  }, []);

  const setChoice = useCallback((next: ThemeChoice) => {
    try {
      if (next === "system") window.localStorage.removeItem(THEME_STORAGE_KEY);
      else window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage can be blocked; the choice still applies for this visit.
    }
    setChoiceState(next);
    apply(next);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  return { choice, setChoice };
}
