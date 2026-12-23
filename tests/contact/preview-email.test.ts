import { describe, expect, it, vi } from "vitest";
import { connectPreviewEmail } from "../../tools/contact-preview-email.mjs";

const config = {
  token: "test-token", account: "0123456789abcdef0123456789abcdef",
  sendFrom: "contact@notify.subzerodev.com", to: "inbox@example.com",
};
const email = {
  from: { email: config.sendFrom, name: "SubZeroDev Contact" },
  to: config.to,
  replyTo: "visitor@example.com",
  subject: "[Job Opportunity] Visitor",
  text: "Preview message",
  html: "<div>Preview message</div>",
};

describe("Cloudflare delivery in the local preview", () => {
  it("sends the test to the configured inbox and maps Reply-To", async () => {
    const request = vi.fn<typeof fetch>(async () => Response.json({ success: true, result: { queued: [config.to] } }));
    const transport = await connectPreviewEmail(config, request);
    await transport.send(email);
    expect(request).toHaveBeenCalledTimes(1);
    const [url, options] = request.mock.calls[0]!;
    expect(url).toBe(`https://api.cloudflare.com/client/v4/accounts/${config.account}/email/sending/send`);
    expect(options?.headers).toMatchObject({ Authorization: "Bearer test-token" });
    expect(JSON.parse(String(options?.body))).toEqual({
      from: { address: config.sendFrom, name: "SubZeroDev Contact" },
      to: [config.to],
      reply_to: email.replyTo,
      subject: `[Contact test] ${email.subject}`,
      text: email.text,
      html: email.html,
    });
  });

  it("looks up the account when needed and refuses a different recipient", async () => {
    const request = vi.fn<typeof fetch>(async () => Response.json({ success: true, result: [{ account: { id: config.account } }] }));
    const transport = await connectPreviewEmail({ ...config, account: undefined }, request);
    await expect(transport.send({ ...email, to: "other@example.com" })).rejects.toThrow("Unexpected preview email address");
    expect(request).toHaveBeenCalledTimes(1);
    expect(request.mock.calls[0]?.[0]).toBe("https://api.cloudflare.com/client/v4/zones?name=subzerodev.com");
  });

  it("fails when Cloudflare reports a suppressed recipient instead of a send", async () => {
    const request = vi.fn<typeof fetch>(async () => Response.json({ success: true, result: { suppressed_recipients: [config.to] } }));
    const transport = await connectPreviewEmail(config, request);
    await expect(transport.send(email)).rejects.toThrow("Cloudflare Email Sending rejected the test");
  });
});
