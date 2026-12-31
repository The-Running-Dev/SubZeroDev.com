import { describe, expect, it } from "vitest";

import { checkedLinks, contactChannelsValidator, validateInventory } from "../../src/content";
import { channelsOff, channelsOn, offDocument, onDocument } from "../helpers/channels";
import { context } from "./fixtures";
import { fixtureDeck } from "./pitch-deck-fixture";
import { projects } from "../helpers/site-data";

const accepts = (document: unknown) => contactChannelsValidator(document).ok;

describe("S50.1 — site/contact-channels.json", () => {
  it("accepts every channel off, every channel on, and each one alone", () => {
    expect(accepts(offDocument)).toBe(true);
    expect(accepts(onDocument)).toBe(true);
    for (const name of ["chat", "whatsapp", "booking"] as const) expect(accepts({ ...offDocument, [name]: onDocument[name] }), name).toBe(true);
  });

  it("builds the three addresses", () => {
    expect(channelsOff).toEqual({ chat: null, whatsapp: null, booking: null });
    expect(channelsOn).toEqual({
      chat: { origin: "https://chat.example.test", url: "https://chat.example.test/widget?website_token=ExampleWebsiteToken12345" },
      whatsapp: { url: "https://wa.me/example.name_1" },
      booking: { url: "https://cal.com/example/consultation", provider: "Cal.com" },
    });
  });

  it.each([
    ["another version", { ...offDocument, version: 2 }],
    ["a missing channel", { version: 1, chat: null, whatsapp: null }],
    ["an unknown channel", { ...offDocument, telegram: null }],
    ["false for off", { ...offDocument, chat: false }],
    ["an unknown chat field", { ...offDocument, chat: { ...onDocument.chat, apiToken: "x" } }],
  ])("refuses %s", (_name, document) => expect(accepts(document)).toBe(false));

  it.each([
    "http://chat.example.test", "https://chat.example.test/", "https://chat.example.test/app", "https://chat.example.test:8443",
    "https://user@chat.example.test", "https://chat.example.test?x=1", "chat.example.test", "javascript:alert(1)", "",
  ])("refuses the chat origin %j", (origin) => expect(accepts({ ...offDocument, chat: { ...onDocument.chat, origin } })).toBe(false));

  it.each(["short", "ExampleWebsiteToken123456", "ExampleWebsiteToken1234&", ""])("refuses the website token %j", (websiteToken) =>
    expect(accepts({ ...offDocument, chat: { ...onDocument.chat, websiteToken } })).toBe(false));
});

describe("S50.2 — a phone number cannot be published as the WhatsApp contact (C24)", () => {
  it.each(["example", "example.name_1", "studio42", "a_1"])("accepts the username %j", (username) =>
    expect(accepts({ ...offDocument, whatsapp: { username } })).toBe(true));

  it.each([
    // A number, as itself and dressed as a name. 555-01xx numbers are reserved for examples.
    "15555550100", "+15555550100", "1.555.555.0100", "1_555_555_0100", "me15555550100", "n1.555.555.0100", "tel15555550100",
    // Not a username.
    "ab", "Example", "exa mple", ".example", "example.", "exa..mple", "www.example", "example/", "example?text=hi", "https://wa.me/example", "e".repeat(36), "",
  ])("refuses %j", (username) => expect(accepts({ ...offDocument, whatsapp: { username } })).toBe(false));

  it.each([{ number: "15555550100" }, { url: "https://wa.me/15555550100" }, { username: "example", number: "15555550100" }])(
    "has no field for a number or an address: %j",
    (whatsapp) => expect(accepts({ ...offDocument, whatsapp })).toBe(false),
  );
});

describe("S50.4 — the booking address", () => {
  it.each(["https://cal.com/example/consultation", "https://cal.eu/example/30min", "https://calendly.com/example/intro-call"])("accepts %s", (url) =>
    expect(accepts({ ...offDocument, booking: { url } })).toBe(true));

  it.each([
    "http://cal.com/example/consultation", "https://cal.com/example", "https://cal.com/example/a/b", "https://cal.com/example/consultation/",
    "https://cal.com/example/consultation?email=x", "https://cal.com/example/consultation#x", "https://cal.com.example.test/example/consultation",
    "https://app.cal.com/example/consultation", "https://user@cal.com/example/consultation", "https://checkout.example.test/a/b", "",
  ])("refuses %j", (url) => expect(accepts({ ...offDocument, booking: { url } })).toBe(false));
});

describe("S50.3 — an enabled channel is in the link gate's set (C17)", () => {
  const inventory = validateInventory(projects, context);
  if (!inventory.ok) throw new Error("committed inventory failed to validate");
  const urls = (channels: typeof channelsOn) => checkedLinks(inventory.value, fixtureDeck(), channels, {}).map((link) => link.url as string);

  it("adds nothing while the channels are off, and one address for each that is on", () => {
    expect(urls(channelsOn).length - urls(channelsOff).length).toBe(3);
    expect(urls(channelsOn)).toEqual(expect.arrayContaining(["https://chat.example.test", "https://wa.me/example.name_1", "https://cal.com/example/consultation"]));
  });

  it("never names the widget's own address, which creates a contact each time it is requested", () => {
    expect(urls(channelsOn).filter((url) => url.includes("website_token"))).toEqual([]);
  });
});
