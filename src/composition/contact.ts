import { pageHeadingClass, renderMasthead } from "subzerodev-platform-ui-masthead";

import type { Inventory } from "../content";
import { primitives, stylesheetFor } from "../presentation";
import type { BodyHtml, StylesheetText } from "../presentation";
import { contactStyles } from "../presentation/contact";
import { subpageMastheadInput } from "./apex";
import { readingPreferencesScript } from "./reading-preferences-script";
import type { ComposedRoute } from "./types";

const previewScript = `(function () {
  var doc = document;
  var root = doc.documentElement;
  ${readingPreferencesScript}

  doc.addEventListener("DOMContentLoaded", function () {
    wireControls();
    var form = doc.querySelector("[data-contact-form]");
    var status = doc.getElementById("contact-status");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      status.textContent = "Preview submission received. No email was sent.";
    });
    form.querySelector('button[type="submit"]').disabled = false;
  });
})();`;

export function composeContact(inventory: Inventory, origin: string): ComposedRoute {
  const masthead = renderMasthead(subpageMastheadInput(inventory, origin, "./contact/", true));
  if (!masthead.ok) {
    throw new Error(`Invalid contact masthead: ${masthead.errors.map((error) => error.code).join(", ")}`);
  }

  const bodyHtml = [
    `<script>${previewScript}</script>`,
    `<div class="${primitives.page.className}"><div class="${primitives.stack.className}">`,
    masthead.value.html,
    `<main id="contact" class="${primitives.stack.className}" data-contact-page>
      <h1 class="${pageHeadingClass}">Get in Touch</h1>
      <p data-contact-intro>Have a project in mind, a role to discuss, or just something to say? Drop me a line.</p>
      <form data-contact-form method="post" action="/api/contact">
        <fieldset>
          <legend>What are you reaching out about?</legend>
          <div data-contact-options>
            <label><input type="radio" name="topic" value="consulting" required> Consulting</label>
            <label><input type="radio" name="topic" value="job"> Job opportunity</label>
            <label><input type="radio" name="topic" value="personal"> Personal</label>
          </div>
        </fieldset>
        <div data-contact-details>
          <label for="contact-name">Name
            <input id="contact-name" name="name" autocomplete="name" maxlength="120" required>
          </label>
          <label for="contact-email">Email
            <input id="contact-email" name="email" type="email" autocomplete="email" maxlength="254" required>
          </label>
        </div>
        <label for="contact-message">Message
          <textarea id="contact-message" name="message" rows="4" maxlength="4000" required></textarea>
        </label>
        <label for="contact-url">Link <span data-contact-optional>(optional)</span>
          <input id="contact-url" name="url" type="url" inputmode="url" maxlength="1024" placeholder="https://">
        </label>
        <div data-contact-actions>
          <button type="submit" disabled>Send</button>
          <p>Preview only. Submitting here won’t send email.</p>
        </div>
        <p id="contact-status" role="status"></p>
      </form>
    </main>`,
    `</div></div>`,
  ].join("") as BodyHtml;
  return {
    bodyHtml,
    stylesheet: `${stylesheetFor(bodyHtml)}\n\n${masthead.value.css}\n\n${contactStyles}` as StylesheetText,
  };
}
