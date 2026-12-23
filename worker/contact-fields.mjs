export const contactTopics = {
  consulting: "Consulting",
  job: "Job opportunity",
  personal: "Personal",
};

export const contactLimits = { topic: 20, name: 120, email: 254, message: 4000, url: 1024 };
export const emailAddress = /^[^\s@<>(),;:\[\]\\"]+@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i;

export function validateContactFields(values) {
  const clean = {};
  const errors = {};
  for (const [field, limit] of Object.entries(contactLimits)) {
    const raw = values[field];
    clean[field] = typeof raw === "string" ? raw.trim() : "";
    if (typeof raw === "string" && raw.length > limit) errors[field] = `Use ${limit} characters or fewer.`;
  }
  if (!Object.hasOwn(contactTopics, clean.topic)) errors.topic = "Choose a topic.";
  if (!clean.name) errors.name = "Enter your name.";
  if (!clean.email) errors.email = "Enter your email address.";
  else if (!emailAddress.test(clean.email) || /[\r\n]/.test(values.email)) errors.email = "Enter a valid email address.";
  if (!clean.message) errors.message = "Enter your message.";
  if (clean.url && !errors.url) {
    try {
      const url = new URL(clean.url);
      if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) errors.url = "Enter a link starting with https:// or http://.";
    } catch { errors.url = "Enter a link starting with https:// or http://."; }
  }
  return { clean, errors };
}
