// Content — the ways to reach the owner besides the contact form (contract § Contact channels).
//
// `site/contact-channels.json` holds public values only, because everything in it is published. A
// channel that is `null` is off and leaves nothing on the page. The addresses are built here from the
// narrowest value that identifies each channel, so a phone number has nowhere to go (`C24`).

import type { Validator } from "subzerodev-data-json";
import { zodValidator } from "subzerodev-data-json/zod";
import { z } from "zod";

import { absoluteHttpsUrl } from "./links";
import type { AbsoluteUrl } from "./types";

export type ContactChannels = {
  /** A self-hosted Chatwoot. `url` is the widget's own page; `origin` is what its messages come from. */
  readonly chat: { readonly origin: AbsoluteUrl; readonly url: AbsoluteUrl } | null;
  readonly whatsapp: { readonly url: AbsoluteUrl } | null;
  readonly booking: { readonly url: AbsoluteUrl; readonly provider: string } | null;
};

const bookingProviders: Readonly<Record<string, string>> = {
  "cal.com": "Cal.com",
  "cal.eu": "Cal.com",
  "calendly.com": "Calendly",
};

function parsed(value: string): URL | null {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

// `https://host`, with no port, path, trailing slash or credentials.
const isBareOrigin = (value: string): boolean => {
  const url = parsed(value);
  return url !== null && url.protocol === "https:" && url.port === "" && url.origin === value;
};

// WhatsApp's own rules for a username, and no long run of digits: a phone number is refused even when
// it is dressed as a name.
const isWhatsAppUsername = (value: string): boolean =>
  /^(?=.*[a-z])[a-z0-9._]{3,35}$/.test(value) &&
  !/^\.|\.$|\.\.|^www\./.test(value) &&
  !/\d{7}/.test(value.replace(/[._]/g, ""));

// One event's page at a provider we have checked, and nothing after it.
const isBookingUrl = (value: string): boolean => {
  const url = parsed(value);
  return url !== null && Object.hasOwn(bookingProviders, url.hostname) &&
    /^\/[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+$/.test(url.pathname) &&
    `https://${url.hostname}${url.pathname}` === value;
};

const contactChannelsSchema = z
  .object({
    version: z.literal(1),
    chat: z
      .object({
        origin: z.string().refine(isBareOrigin, "must be an https origin with nothing after the host"),
        websiteToken: z.string().regex(/^[A-Za-z0-9]{24}$/, "must be the inbox's 24-character website token"),
      })
      .strict()
      .nullable(),
    whatsapp: z
      .object({ username: z.string().refine(isWhatsAppUsername, "must be a WhatsApp username, never a phone number") })
      .strict()
      .nullable(),
    booking: z
      .object({ url: z.string().refine(isBookingUrl, "must be one event's address on cal.com, cal.eu or calendly.com, with no query") })
      .strict()
      .nullable(),
  })
  .strict()
  .transform(({ chat, whatsapp, booking }): ContactChannels => ({
    chat: chat && { origin: absoluteHttpsUrl(chat.origin), url: absoluteHttpsUrl(`${chat.origin}/widget?website_token=${chat.websiteToken}`) },
    whatsapp: whatsapp && { url: absoluteHttpsUrl(`https://wa.me/${whatsapp.username}`) },
    booking: booking && { url: absoluteHttpsUrl(booking.url), provider: bookingProviders[new URL(booking.url).hostname]! },
  }));

export const contactChannelsValidator: Validator<ContactChannels> = zodValidator(contactChannelsSchema);
