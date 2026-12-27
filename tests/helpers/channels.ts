// The contact channels as fixtures. The hosts are reserved for examples; nothing here is an account.

import { contactChannelsValidator } from "../../src/content";
import type { ContactChannels } from "../../src/content";

export const offDocument = { version: 1, chat: null, whatsapp: null, booking: null };

export const onDocument = {
  version: 1,
  chat: { origin: "https://chat.example.test", websiteToken: "ExampleWebsiteToken12345" },
  whatsapp: { username: "example.name_1" },
  booking: { url: "https://cal.com/example/consultation" },
};

export function channelsFrom(document: unknown): ContactChannels {
  const result = contactChannelsValidator(document);
  if (!result.ok) throw new Error(result.message);
  return result.value;
}

export const channelsOff = channelsFrom(offDocument);
export const channelsOn = channelsFrom(onDocument);
