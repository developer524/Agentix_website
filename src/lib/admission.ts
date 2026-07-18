import { prisma } from "@/lib/prisma";
import { configuredDomains, getEmailDomain, isAdminEmail, validateWorkEmail } from "@/lib/work-email";

const DEFAULT_EDUCATION_SUFFIXES = [
  ".edu",
  ".ac.uk",
  ".edu.au",
  ".edu.in",
  ".ac.in",
  ".edu.sg",
  ".ac.jp",
  ".edu.cn",
  ".edu.hk",
  ".ac.nz",
  ".ac.za",
  ".edu.br",
  ".edu.sa",
  ".edu.qa",
];

function educationSuffixes() {
  const configured = (process.env.EDUCATIONAL_EMAIL_SUFFIXES ?? "")
    .split(",")
    .map((suffix) => suffix.trim().toLowerCase())
    .filter(Boolean);
  return configured.length > 0 ? configured : DEFAULT_EDUCATION_SUFFIXES;
}

function matchesDomain(domain: string, allowed: string) {
  return domain === allowed || domain.endsWith(`.${allowed}`);
}

export async function validateInstitutionalEmail(value: string) {
  const baseline = validateWorkEmail(value);
  if (!baseline.valid || !baseline.domain) return baseline;
  if (isAdminEmail(value)) return baseline;

  const domain = getEmailDomain(value);
  const envAllowed = [...configuredDomains()].some((allowed) => matchesDomain(domain, allowed));
  const educationAllowed = educationSuffixes().some((suffix) => domain.endsWith(suffix));
  if (envAllowed || educationAllowed) return baseline;

  const registered = await prisma.organizationDomain.findFirst({
    where: { domain, isActive: true },
    select: { id: true },
  });
  if (registered) return baseline;

  const strict = process.env.REQUIRE_EMAIL_DOMAIN_ALLOWLIST !== "false";
  if (strict) {
    return {
      valid: false,
      domain,
      reason: "This organization is not yet in the Womo Labs institutional access registry.",
    };
  }

  return baseline;
}
