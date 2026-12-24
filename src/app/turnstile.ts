type WidgetOptions = {
  sitekey: string;
  action: string;
  appearance: "interaction-only";
  callback: (token: string) => void;
  "before-interactive-callback": () => void;
  "after-interactive-callback": () => void;
  "expired-callback": () => void;
  "error-callback": () => void;
};

type Turnstile = {
  render: (node: HTMLElement, options: WidgetOptions) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

let loading: Promise<Turnstile> | undefined;

export function loadTurnstile(): Promise<Turnstile> {
  const browser = window as Window & { turnstile?: Turnstile };
  if (browser.turnstile) return Promise.resolve(browser.turnstile);
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.async = true;
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.onload = () => {
        if (browser.turnstile) resolve(browser.turnstile);
        else reject(new Error("Turnstile did not initialise."));
      };
      script.onerror = () => reject(new Error("Turnstile could not load."));
      document.head.append(script);
    });
  }
  return loading;
}
