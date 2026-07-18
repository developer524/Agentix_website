const DEFAULT_BLOCKED_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "yahoo.co.uk",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "msn.com",
  "icloud.com",
  "me.com",
  "mac.com",
  "aol.com",
  "proton.me",
  "protonmail.com",
  "pm.me",
  "gmx.com",
  "gmx.net",
  "mail.com",
  "yandex.com",
  "zoho.com",
  "fastmail.com",
  "hey.com",
]);

function configuredSet(value?: string) {
  return new Set(
    (value ?? "")
      .split(",")
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean),
  );
}

export function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

export function getEmailDomain(value: string) {
  const email = normalizeEmail(value);
  const at = email.lastIndexOf("@");
  return at > 0 ? email.slice(at + 1) : "";
}

export function validateWorkEmail(value: string): { valid: boolean; reason?: string; domain?: string } {
  const email = normalizeEmail(value);
  const domain = getEmailDomain(email);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !domain) {
    return { valid: false, reason: "Enter a valid work email address." };
  }

  const additionallyBlocked = configuredSet(process.env.BLOCKED_EMAIL_DOMAINS);

  if (DEFAULT_BLOCKED_DOMAINS.has(domain) || additionallyBlocked.has(domain)) {
    return { valid: false, reason: "Use your company email—not a personal email provider." };
  }

  return { valid: true, domain };
}

export function configuredDomains() {
  return configuredSet(process.env.ALLOWED_WORK_EMAIL_DOMAINS);
}

export function isAdminEmail(email?: string | null) {
  if (!email) return false;
  const admins = configuredSet(process.env.ADMIN_EMAILS);
  return admins.has(normalizeEmail(email));
}
