import { useEffect, useState } from "react";

const sizes = ["standard", "large", "small"] as const;
type TextSize = (typeof sizes)[number];

function save(attribute: string, key: string, value: string) {
  document.documentElement.setAttribute(attribute, value);
  try { localStorage.setItem(key, value); } catch { /* Preferences still apply for this visit. */ }
}

function capitalize(word: string) {
  return word[0]!.toUpperCase() + word.slice(1);
}

export function ReadingControls() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [size, setSize] = useState<TextSize>("standard");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    setTheme(root.dataset.theme === "light" ? "light" : "dark");
    setSize(sizes.find((value) => value === root.dataset.textSize) ?? "standard");
    setReady(true);
  }, []);

  const nextSize = sizes[(sizes.indexOf(size) + 1) % sizes.length]!;
  const themeTitle = `${capitalize(theme)} theme`;
  const sizeTitle = `Text size: ${capitalize(size)}`;

  return (
    <div className="reading-controls" role="group" aria-label="Reading preferences">
      <button type="button" className="reading-controls-size" data-control="size" data-size={size}
        hidden={!ready} title={sizeTitle} aria-label={`${sizeTitle}. Switch to ${nextSize}`}
        onClick={() => { setSize(nextSize); save("data-text-size", "szd-text-size", nextSize); }}>
        <span aria-hidden="true">A<small>A</small></span>
      </button>
      <button type="button" data-control="theme" aria-label={themeTitle} title={themeTitle}
        aria-pressed={theme === "dark"} hidden={!ready} onClick={() => {
          const next = theme === "dark" ? "light" : "dark";
          setTheme(next);
          save("data-theme", "szd-theme", next);
        }}>
        <svg data-icon="moon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M20 14a8.5 8.5 0 0 1-10-10 8.5 8.5 0 1 0 10 10Z" />
        </svg>
        <svg data-icon="sun" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
        </svg>
      </button>
    </div>
  );
}
