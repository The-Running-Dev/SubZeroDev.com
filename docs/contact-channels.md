# Contact channels

How to turn on the chat, WhatsApp and booking links, check them, and turn them off again. What they must
keep true is `W11` to `W13`, `C24` and `V24` in the [contract](../design/20-contract.md).

The chat and booking are on; WhatsApp is off. [`site/contact-channels.json`](../site/contact-channels.json) switches them:

```json
{
  "version": 1,
  "chat": { "origin": "https://chat.example.com", "websiteToken": "<24 letters and digits>" },
  "whatsapp": { "username": "<username>" },
  "booking": { "url": "https://cal.com/<name>/<event>" }
}
```

`null` is off. **Everything in this file is published**, so it holds no secret and no phone number; the
build refuses a number given as the WhatsApp username. A change goes live with the next release.

Turn on one channel at a time, and do its check on the live site before the next.

## Chat

Contact links to it, and a button in the bottom corner of every page opens it.

Needs a running Chatwoot ([`SubZeroDev.Infra`](https://github.com/AbsoluteZeroDev/SubZeroDev.Infra) deploys it, with its own instructions).

1. In Chatwoot, add an inbox of the type Website. Set its website to `https://subzerodev.com`.
2. In the inbox's settings:
   - **Allowed domains:** `https://subzerodev.com,https://www.subzerodev.com`. No other site can then show your chat.
   - **Pre-chat form:** on, with name and email both required. Without an email address there is no way to answer someone who has left.
   - **Business hours:** your real hours and time zone, and an away message that does not promise when you will answer.
   - No campaigns and no bot.
3. Copy the inbox's **website token**. It is the `websiteToken: '…'` value in the script Chatwoot shows;
   do not paste the script itself anywhere. **Your profile's access token is also 24 characters. It gives
   full access to your account, and the build cannot tell the two apart.** The right one is in the script.
4. Put the address and the token in the file and release.

Check, on the live site:

- [ ] Send a message as a visitor. Your phone shows it with the Chatwoot app open, in the background and locked.
- [ ] Answer from the phone. The answer appears on the page.
- [ ] Close the visitor's tab and answer again. It arrives by email after about two minutes, and an answer to that email reaches a mailbox you read. Look at the sender and reply addresses: a visitor sees both.
- [ ] Set yourself away. The chat says you are away and still takes a message.
- [ ] In another browser without signing in, the Chatwoot dashboard asks for a login and offers no sign-up.

Chatwoot's phone notifications pass through Chatwoot's own relay and then Apple or Google, with the
sender's name and the start of the message.

## WhatsApp

1. In the WhatsApp app on your **personal** account, choose a username. Do not use WhatsApp Business: its
   profile shows the number even with a username.
2. Leave the optional username key off, or new people cannot write to you without knowing it.
3. **Before** changing the file, open `https://wa.me/<username>` from an account and a phone that do not
   have you as a contact, send a message, and answer it.
   - [ ] The number is in none of: the link, the page it opens, your profile, the conversation, a notification.
   - [ ] The profile's name, photo and about text are ones you want strangers to see.
4. Put the username in the file and release, then repeat the check from the live page.

If the number shows anywhere, leave it off.

## Booking

1. Make an account at Cal.com or Calendly and connect the calendar that holds your real appointments. A
   calendar they cannot sign in to, such as Proton Calendar, is added to Cal.com as a shared link with its
   ICS Feed app. That only reads: bookings are not written into the calendar, and a new event in it can
   take hours to show.
2. Make one event: its length, your hours, the notice you need, the gap between calls and the meeting link.
   Set no price.
3. Put the event's address in the file, without anything after a `?`, and release.

- [ ] An hour that is busy in the calendar is not offered.
- [ ] A booking made with the browser set to another time zone lands at the right hour, and both sides get an email.
- [ ] Moving it and cancelling it update the calendar.

## Turning one off

Set the channel to `null` and release. The page returns to what it was before, and nothing else has to be
undone. A page someone already has open keeps its link until it is reloaded. If the chat has to stop at
once, stop Chatwoot: the site's form keeps working, and the panel says the chat has not loaded.

After any change, send a message with the contact form and see that it arrives.

## What has been shown so far

| What | How it was checked | State on 2026-12-27 |
|---|---|---|
| With all channels off, Contact is unchanged and requests nothing more | Browser tests over the published files | Shown |
| The panel: keyboard, both themes, phone and desktop widths, blocked chat, navigation, reload | Browser tests with a stand-in chat | Shown |
| The panel and Chatwoot understand each other: messages both ways, unread count, theme, no cookies | A run against Chatwoot 4.21.0 on a local machine | Shown |
| An answer to someone who has left goes out by email | The same run, with a local mail catcher | Shown; real delivery is not |
| Chatwoot on the real server | Deployment and health checks, 2026-12-27 | Running |
| Phone notifications, answers both ways, email delivery | The owner's checks above | Not done |
| The number stays hidden on WhatsApp | The owner's check above | Not done |
| A real booking | The owner's checks above | Not done |
