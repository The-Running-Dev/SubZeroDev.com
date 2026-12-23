const api = "https://api.cloudflare.com/client/v4";

export async function connectPreviewEmail({ token, account, sendFrom, to }, request = fetch) {
  if (!token || !sendFrom || !to) throw new Error("The preview needs a Cloudflare token and the fixed sender and inbox configuration.");
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

  if (!account) {
    const zone = await request(`${api}/zones?name=subzerodev.com`, { headers, signal: AbortSignal.timeout(8000) });
    const data = await zone.json();
    if (!zone.ok || data.success !== true || data.result?.length !== 1) {
      throw new Error("Cloudflare could not look up the zone. Set CLOUDFLARE_ACCOUNT_ID or use a token with Zone Read.");
    }
    account = data.result[0]?.account?.id;
  }
  if (!/^[a-f0-9]{32}$/i.test(account ?? "")) throw new Error("Cloudflare did not provide a valid account ID.");

  return {
    async send(email) {
      if (email.from.email !== sendFrom || email.to !== to) throw new Error("Unexpected preview email address.");
      const reply = await request(`${api}/accounts/${account}/email/sending/send`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          from: { address: sendFrom, name: email.from.name },
          to: [to],
          reply_to: email.replyTo,
          subject: `[Contact test] ${email.subject}`,
          text: email.text,
          html: email.html,
        }),
        signal: AbortSignal.timeout(8000),
      });
      const data = await reply.json();
      const accepted = [...(data.result?.delivered ?? []), ...(data.result?.queued ?? [])];
      if (!reply.ok || data.success !== true || !accepted.some((address) => typeof address === "string" && address.toLowerCase() === to.toLowerCase())) {
        const code = data.errors?.[0]?.code;
        throw new Error(`Cloudflare Email Sending rejected the test (HTTP ${reply.status}${Number.isInteger(code) ? `, code ${code}` : ""}).`);
      }
    },
  };
}
