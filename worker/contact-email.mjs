import { contactTopics } from "./contact-fields.mjs";

const htmlEntities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => htmlEntities[character]);
}

export function contactEmail(input, from, to) {
  const name = input.name.replace(/[\p{Cc}\s]+/gu, " ").trim() || "Visitor";
  const category = input.topic === "job" ? "Job Opportunity" : contactTopics[input.topic];
  const message = input.message.replace(/\r\n?/g, "\n");
  const link = input.url ? escapeHtml(input.url) : "";

  return {
    from: { email: from, name: "SubZeroDev Contact" },
    to,
    replyTo: input.email,
    subject: `[${category}] ${name}`,
    text: [
      message,
      "",
      "\u2014",
      `${name} \u00b7 ${input.email}`,
      ...(input.url ? [`Link: ${input.url}`] : []),
      "Sent via SubZeroDev.com",
    ].join("\n"),
    html: `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.55;overflow-wrap:anywhere">
  <div>${escapeHtml(message).replaceAll("\n", "<br>")}</div>
  <div style="margin-top:24px;padding-top:12px;border-top:1px solid #888;font-size:14px">
    <div><strong>${escapeHtml(name)}</strong> &middot; ${escapeHtml(input.email)}</div>
    ${link ? `<div><strong>Link</strong> &middot; <a href="${link}">${link}</a></div>` : ""}
    <div>Sent via <a href="https://subzerodev.com/contact/">SubZeroDev.com</a></div>
  </div>
</div>`,
  };
}
