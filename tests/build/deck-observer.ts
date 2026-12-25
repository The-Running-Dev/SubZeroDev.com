// Reads a loaded /investors/ page the way a reader sees it, for `assertDeckContent`. The page is loaded
// in a context with scripting turned off, so nothing here depends on the page's own script. It reads
// the DOM; it never reads the build's input.

// The functions given to `page.evaluate` run in the browser, which this program's types do not describe.
/* eslint-disable @typescript-eslint/no-explicit-any */
declare const document: any;
declare const Node: any;
declare const getComputedStyle: any;
declare const CSSTransition: any;
declare const localStorage: any;
declare const axe: any;
type Element = any;
type HTMLElement = any;

import type { Page } from "playwright";

import type { ObservedDeck } from "../../src/verification";

export async function observeDeck(page: Page): Promise<ObservedDeck> {
  return page.evaluate(() => {
    const region = document.querySelector(".deck");
    if (region === null) throw new Error("the page has no deck region");
    const contents = [...region.querySelectorAll(":scope > nav a")].map((a) => ({
      label: (a.textContent ?? "").trim(),
      href: a.getAttribute("href") ?? "",
    }));

    // The visible text of a field is the text of the smallest element that holds it (a `<wbr>` break
    // opportunity does not make an element a container); a link
    // contributes its label and then its address, and a status the word the reader sees.
    // The version and part indicators on a slide are the page's, not the author's.
    const collect = (node: Element, out: string[]): void => {
      const part = node.getAttribute("data-part");
      if (part === "version" || part === "part") return;
      if (node.tagName === "A") {
        out.push((node.textContent ?? "").trim(), node.getAttribute("href") ?? "");
        return;
      }
      if (node.hasAttribute("data-status") || [...node.children].every((c) => c.tagName === "WBR")) {
        const text = (node.textContent ?? "").trim();
        if (text !== "") out.push(text);
        return;
      }
      for (const child of node.childNodes) {
        if (child.nodeType === Node.ELEMENT_NODE) collect(child as Element, out);
        else if (child.nodeType === Node.TEXT_NODE && (child.textContent ?? "").trim() !== "") {
          out.push((child.textContent ?? "").trim());
        }
      }
    };

    const sections = [...region.querySelectorAll(":scope > section")].map((section) => {
      const content: string[] = [];
      collect(section, content);
      return { id: section.id, content };
    });
    return { contents, sections };
  });
}
