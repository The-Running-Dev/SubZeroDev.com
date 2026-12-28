import { contactErrorColors } from "./palette";

export const contactStyles = `
.page:has([data-contact-page]) {
  box-sizing: border-box;
  padding-bottom: var(--space-2);
}

.stack > [data-contact-page] {
  margin-top: 0;
}

.page [data-contact-page] h1 {
  max-width: 56ch;
  font-size: clamp(1.25rem, 3vw, 1.5rem);
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.025em;
}

[data-contact-intro] {
  max-width: 68ch;
}

[data-contact-form] {
  --contact-gap: 0.55rem;
  --contact-error: ${contactErrorColors.dark};
  box-sizing: border-box;
  display: grid;
  min-width: 0;
  width: min(100%, 52rem);
  gap: var(--contact-gap);
  padding: 0.65rem 0.85rem;
  border: 1px solid var(--rule);
  border-radius: 0.5rem;
  background: color-mix(in srgb, var(--fg) 3%, var(--bg));
}

:root[data-theme="light"] [data-contact-form] {
  --contact-error: ${contactErrorColors.light};
}

[data-contact-error] {
  display: block;
  color: var(--contact-error);
  font-size: var(--step--1);
  line-height: 1.35;
  min-block-size: 1lh;
  margin-top: 0.15rem;
}

@media (max-width: 480px) {
  [data-contact-error="url"] {
    min-block-size: 2lh;
  }
}

[data-contact-form] fieldset {
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}

[data-contact-form] legend,
[data-contact-form] label {
  font-size: var(--step--1);
  font-weight: 700;
}

[data-contact-form] legend {
  margin-bottom: 0.3rem;
}

[data-contact-options],
[data-contact-details] {
  display: grid;
  gap: var(--contact-gap);
}

[data-contact-options] label {
  display: flex;
  min-height: 2.5rem;
  align-items: center;
  gap: 0.45rem;
  padding: 0.3rem 0.6rem;
  border: 1px solid var(--rule);
  border-radius: 0.3rem;
  cursor: pointer;
}

[data-contact-options] label:has(input:checked) {
  border-color: var(--link);
  background: color-mix(in srgb, var(--link) 12%, var(--bg));
}

[data-contact-options] input {
  margin: 0;
  accent-color: var(--link);
}

[data-contact-form] input:not([type="radio"]),
[data-contact-form] textarea {
  box-sizing: border-box;
  display: block;
  width: 100%;
  margin-top: 0.2rem;
  padding: 0.45rem 0.6rem;
  border: 1px solid var(--rule);
  border-radius: 0.3rem;
  color: var(--fg);
  background: var(--bg);
  font: inherit;
  font-size: var(--step-0);
  font-weight: 400;
}

[data-contact-form] textarea {
  line-height: 1.45;
  resize: vertical;
}

[data-contact-form] input[aria-invalid="true"],
[data-contact-form] textarea[aria-invalid="true"],
[data-contact-form] fieldset[aria-invalid="true"] [data-contact-options] label {
  border-color: var(--contact-error);
}

[data-contact-form] input:focus-visible,
[data-contact-form] textarea:focus-visible,
[data-contact-form] button:focus-visible {
  outline: 2px solid var(--link);
  outline-offset: 3px;
}

[data-contact-optional],
[data-contact-actions] p {
  color: var(--fg-muted);
  font-size: var(--step--1);
  font-weight: 400;
}

[data-contact-actions] {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

[data-contact-verification] {
  inline-size: 300px;
  max-inline-size: 100%;
  line-height: 0;
}

[data-contact-verification][data-challenge-shown] {
  margin-block-end: var(--contact-gap);
}

@media (max-width: 360px) {
  [data-contact-verification] {
    zoom: 0.85;
  }
}

[data-contact-actions] button {
  min-height: 2.5rem;
  padding: 0.45rem 0.9rem;
  border: 1px solid var(--link);
  border-radius: 0.3rem;
  color: var(--bg);
  background: var(--link);
  font: inherit;
  font-size: var(--step--1);
  font-weight: 700;
  cursor: pointer;
}

[data-contact-form] :is(input, textarea, button):disabled,
[data-contact-options] label:has(input:disabled) {
  opacity: 0.6;
  cursor: not-allowed;
}

#contact-status {
  color: var(--link);
  font-size: var(--step--1);
}

#contact-status:empty {
  margin-top: calc(-1 * var(--contact-gap));
}

[data-contact-preview-email] {
  max-width: 52rem;
  padding: 0.65rem 0.85rem;
  border: 1px solid var(--rule);
  border-radius: 0.5rem;
  overflow-wrap: anywhere;
}

[data-contact-preview-email] pre {
  white-space: pre-wrap;
}

@media (min-width: 860px) {
  [data-contact-details] {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1080px) {
  [data-contact-options] {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
`;

// The other channels and the chat's panel (`W11`, `W12`), in the form's own colours and shapes. Built into
// the page only while a channel is on.
export const channelStyles = `
[data-contact-channels] {
  box-sizing: border-box;
  display: grid;
  width: min(100%, 52rem);
  gap: 0.55rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

[data-contact-channels] li {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.15rem;
}

[data-contact-channels] a {
  font-weight: 700;
}

[data-contact-channels] span {
  color: var(--fg-muted);
  font-size: var(--step--1);
  line-height: 1.45;
  overflow-wrap: anywhere;
}

[data-chat-panel],
[data-chat-launcher] {
  position: fixed;
  z-index: 20;
  right: 1rem;
  bottom: 1rem;
  color: var(--fg);
  font-family: var(--font-sans);
  font-size: var(--step-0);
}

[data-chat-panel] {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: min(24rem, calc(100vw - 2rem));
  height: min(36rem, calc(100dvh - 7rem));
  overflow: hidden;
  border: 1px solid var(--rule);
  border-radius: 0.5rem;
  background: var(--bg);
}

[data-chat-panel][hidden] {
  display: none;
}

[data-chat-bar] {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.35rem 0.6rem;
  border-bottom: 1px solid var(--rule);
}

[data-chat-panel] p {
  margin: 0;
  padding: 0.6rem;
  font-size: var(--step--1);
  line-height: 1.45;
}

[data-chat-panel] iframe {
  flex: 1;
  min-height: 0;
  width: 100%;
  border: 0;
}

[data-chat-launcher] {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

[data-chat-launcher] span:not(:empty) {
  padding: 0.2rem 0.5rem;
  border: 1px solid var(--rule);
  border-radius: 0.3rem;
  background: var(--bg);
  font-size: var(--step--1);
}

[data-chat-bar] button,
[data-chat-launcher] button {
  min-height: 2.5rem;
  padding: 0.45rem 0.9rem;
  border: 1px solid var(--link);
  border-radius: 0.3rem;
  color: var(--link);
  background: var(--bg);
  font: inherit;
  font-size: var(--step--1);
  font-weight: 700;
  cursor: pointer;
}

[data-chat-launcher] button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 3.25rem;
  height: 3.25rem;
  padding: 0;
  border-radius: 50%;
  color: var(--bg);
  background: var(--link);
}

/* Room at the end of a page, so the button never rests on the last thing there. A slide deck keeps
   its height, and makes room beside its controls, which sit at the bottom of the window. */
body:has([data-chat-launcher]) .page:not(:has([data-deck])) {
  padding-bottom: 5.25rem;
}

body:has([data-chat-launcher]) #app [data-deck] > [data-part="controls"] {
  padding-right: 3.75rem;
}

[data-chat-bar] button:focus-visible,
[data-chat-launcher] button:focus-visible,
[data-chat-panel]:focus-visible {
  outline: 2px solid var(--link);
  outline-offset: 3px;
}

@media (max-width: 480px) {
  [data-chat-panel] {
    inset: 0;
    width: 100%;
    height: 100dvh;
    border: 0;
    border-radius: 0;
  }

  [data-chat-panel]:focus-visible {
    outline-offset: -3px;
  }
}

@media print {
  [data-chat-panel],
  [data-chat-launcher] {
    display: none;
  }
}
`;
