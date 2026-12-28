import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { MouseEvent, ReactNode } from "react";
import type { ContactChannels } from "../content/contact-channels";
import type { ContactConfig } from "./site-data";

type ChatConfig = NonNullable<ContactChannels["chat"]>;
type ChatMessage = { event?: unknown; unreadMessageCount?: unknown; config?: { authToken?: unknown }; data?: { widgetAuthToken?: unknown } };

// The widget's own message format: this prefix, then one JSON object with an `event`.
const prefix = "chatwoot-widget:";
const sessionKey = "szd-chat";
const loadLimit = 10_000;

const ChatContext = createContext<{ url: string; open: (trigger: HTMLElement) => boolean } | undefined>(undefined);

const colorScheme = () => document.documentElement.dataset.theme === "light" ? "light" : "dark";

// The conversation's token, so a reload within this tab continues it. The site stores nothing until the
// visitor has opened the chat, and the browser drops it with the tab.
function savedConversation(): string | undefined {
  try { return sessionStorage.getItem(sessionKey) ?? undefined; } catch { return undefined; }
}

function saveConversation(token: unknown) {
  if (typeof token !== "string" || !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(token)) return;
  try { sessionStorage.setItem(sessionKey, token); } catch { /* The conversation lasts until the page is reloaded. */ }
}

// Where the chat opens inside the page. Everywhere else, such as the Pages preview, its link is an
// ordinary one.
function framed(contact: ContactConfig) {
  return contact.mode === "cloudflare" ? contact.origins.includes(location.origin)
    : contact.mode === "local" && ["localhost", "127.0.0.1"].includes(location.hostname);
}

/** A link to the chat's own page. On the release it opens the panel instead (`W12`). */
export function ChatLink({ children }: { children: ReactNode }) {
  const chat = useContext(ChatContext);
  if (!chat) return null;
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (chat.open(event.currentTarget)) event.preventDefault();
  };
  return <a className="link" data-chat-link href={chat.url} target="_blank" rel="noopener noreferrer" onClick={onClick}>{children}</a>;
}

/** Owns the one chat frame, above the routes, so a conversation survives navigation. */
export function ChatProvider({ config, contact, children }: { config: ChatConfig | null; contact: ContactConfig; children: ReactNode }) {
  const [source, setSource] = useState<string>();
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [late, setLate] = useState(false);
  const [count, setCount] = useState(0);
  const [seen, setSeen] = useState(0);
  const frame = useRef<HTMLIFrameElement>(null);
  const panel = useRef<HTMLElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const wasOpen = useRef(false);
  // Known only in the browser, so the served page has no button and hydration matches it.
  const [inPage, setInPage] = useState(false);
  useEffect(() => setInPage(framed(contact)), [contact]);

  useEffect(() => {
    if (!config || !source) return;
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow || event.origin !== config.origin) return;
      if (typeof event.data !== "string" || !event.data.startsWith(prefix)) return;
      let message: ChatMessage | null;
      try { message = JSON.parse(event.data.slice(prefix.length)) as ChatMessage | null; } catch { return; }
      if (message?.event === "loaded") {
        saveConversation(message.config?.authToken);
        send("config-set", {
          locale: "en", position: "right", widgetStyle: "standard", darkMode: colorScheme(),
          hideMessageBubble: true, showPopoutButton: false, showUnreadMessagesDialog: false,
        });
        setLoaded(true);
      } else if (message?.event === "setAuthCookie") {
        saveConversation(message.data?.widgetAuthToken);
      } else if (message?.event === "handleNotificationDot") {
        const value = message.unreadMessageCount;
        setCount(typeof value === "number" && Number.isInteger(value) && value > 0 ? value : 0);
      } else if (message?.event === "closeWindow") {
        setOpen(false);
      }
    };
    const theme = new MutationObserver(() => send("set-color-scheme", { darkMode: colorScheme() }));
    window.addEventListener("message", onMessage);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const timer = setTimeout(() => setLate(true), loadLimit);
    return () => {
      window.removeEventListener("message", onMessage);
      theme.disconnect();
      clearTimeout(timer);
    };

    function send(event: string, values: Record<string, unknown>) {
      frame.current?.contentWindow?.postMessage(prefix + JSON.stringify({ event, ...values }), config!.origin);
    }
  }, [config, source]);

  useEffect(() => {
    if (!config || !loaded) return;
    frame.current?.contentWindow?.postMessage(prefix + JSON.stringify({ event: "toggle-open", isOpen: open }), config.origin);
  }, [config, loaded, open]);

  // The widget goes on counting messages that were read by opening the panel again, so what was there
  // while it was open is taken off.
  useEffect(() => setSeen((before) => open ? count : Math.min(before, count)), [open, count]);
  const unread = count - seen;

  // Focus goes into the panel when it opens and back to what opened it when it is hidden.
  useLayoutEffect(() => {
    if (open === wasOpen.current) return;
    wasOpen.current = open;
    if (open) panel.current?.focus();
    else (trigger.current?.isConnected ? trigger.current : launcher.current)?.focus();
  }, [open]);

  if (!config) return children;

  const show = (from?: HTMLElement) => {
    trigger.current = from ?? null;
    if (!source) {
      const conversation = savedConversation();
      setSource(conversation ? `${config.url}&cw_conversation=${encodeURIComponent(conversation)}` : config.url);
    }
    setOpen(true);
  };
  const context = {
    url: config.url,
    open: (from: HTMLElement) => {
      if (!framed(contact)) return false;
      show(from);
      return true;
    },
  };

  return (
    <ChatContext value={context}>
      {children}
      {source && <section ref={panel} data-chat-panel aria-label="Chat" tabIndex={-1} hidden={!open}
        onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }}>
        <div data-chat-bar>
          <strong>Chat</strong>
          <button type="button" onClick={() => setOpen(false)}>Hide Chat</button>
        </div>
        {!loaded && <p role="status">{late
          ? <>The chat has not loaded. <a className="link" href={config.url} target="_blank" rel="noopener noreferrer">Open it in a new tab</a>, or use the form on the Contact page.</>
          : "Opening the chat."}</p>}
        <iframe ref={frame} title="Chat with SubZeroDev" src={source} referrerPolicy="no-referrer"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads" />
      </section>}
      {inPage && !open && <div data-chat-launcher>
        <span role="status">{unread > 0 && `${unread} new`}</span>
        <button ref={launcher} type="button" aria-label="Open Chat" title="Open Chat" onClick={() => show()}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.4 8.9 8.9 0 0 1-3.9-.9L3 21l1.9-5.1a8.2 8.2 0 0 1-1.4-4.4 8.4 8.4 0 0 1 9-8.4 8.5 8.5 0 0 1 8.5 8.4Z" />
          </svg>
        </button>
      </div>}
    </ChatContext>
  );
}
