import { useEffect, useState } from "react";
import { pageHeadingClass } from "subzerodev-platform-ui-masthead";

export function ContactForm() {
  const [ready, setReady] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  useEffect(() => setReady(true), []);

  return (
    <div id="contact" className="stack" data-contact-page>
      <h1 className={pageHeadingClass}>Get in Touch</h1>
      <p data-contact-intro>Have a project in mind, a role to discuss, or just something to say? Drop me a line.</p>
      <form data-contact-form method="post" onSubmit={(event) => { event.preventDefault(); setSubmitted(true); }}>
        <fieldset>
          <legend>What are you reaching out about?</legend>
          <div data-contact-options>
            <label><input type="radio" name="topic" value="consulting" required /> Consulting</label>
            <label><input type="radio" name="topic" value="job" /> Job opportunity</label>
            <label><input type="radio" name="topic" value="personal" /> Personal</label>
          </div>
        </fieldset>
        <div data-contact-details>
          <label htmlFor="contact-name">Name
            <input id="contact-name" name="name" autoComplete="name" maxLength={120} required />
          </label>
          <label htmlFor="contact-email">Email
            <input id="contact-email" name="email" type="email" autoComplete="email" maxLength={254} required />
          </label>
        </div>
        <label htmlFor="contact-message">Message
          <textarea id="contact-message" name="message" rows={4} maxLength={4000} required />
        </label>
        <label htmlFor="contact-url">Link <span data-contact-optional>(optional)</span>
          <input id="contact-url" name="url" type="url" inputMode="url" maxLength={1024} placeholder="https://" />
        </label>
        <div data-contact-actions>
          <button type="submit" disabled={!ready}>Send</button>
          <p>Preview only. Submitting here won't send email.</p>
        </div>
        <p id="contact-status" role="status">{submitted ? "Preview submission received. No email was sent." : ""}</p>
      </form>
    </div>
  );
}
