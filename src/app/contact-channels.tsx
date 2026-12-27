import type { ContactChannels as Channels } from "../content/contact-channels";
import { ChatLink } from "./chat";

/** The enabled channels, above the form. With all of them off the page is the form alone (`W11`). */
export function ContactChannels({ channels: { chat, whatsapp, booking } }: { channels: Channels }) {
  if (!chat && !whatsapp && !booking) return null;
  return (
    <ul data-contact-channels aria-label="Other ways to get in touch">
      {chat && <li>
        <ChatLink>Start a Chat</ChatLink>
        <span>If I'm away, leave your email address and I'll reply there. The chat runs on {new URL(chat.origin).hostname} and loads only when you open it.</span>
      </li>}
      {whatsapp && <li>
        <a className="link" href={whatsapp.url}>Message on WhatsApp</a>
        <span>Opens WhatsApp on your phone or computer.</span>
      </li>}
      {booking && <li>
        <a className="link" href={booking.url}>Book a Consultation</a>
        <span>Pick a time on {booking.provider}, shown in your own time zone.</span>
      </li>}
    </ul>
  );
}
