import { createTransport } from "nodemailer";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[character] || character);
}

function mailConfig() {
  if (!process.env.EMAIL_SERVER_HOST || !process.env.EMAIL_FROM) return null;
  return {
    transport: createTransport({
      host: process.env.EMAIL_SERVER_HOST,
      port: Number(process.env.EMAIL_SERVER_PORT || 587),
      ...(process.env.EMAIL_SERVER_USER && process.env.EMAIL_SERVER_PASSWORD
        ? { auth: { user: process.env.EMAIL_SERVER_USER, pass: process.env.EMAIL_SERVER_PASSWORD } }
        : {}),
    }),
    from: process.env.EMAIL_FROM,
  };
}

export async function notifyResearchReviewers(input: { requester: string; fullName: string; company: string; jobTitle: string; researchInterest: string; intendedUse: string; requestId: string; publication?: string }) {
  const config = mailConfig();
  const recipients = (process.env.RESEARCH_REVIEW_EMAILS || "vibhu@agentix.pro").split(",").map((value) => value.trim()).filter(Boolean);
  if (!config || recipients.length === 0) return;

  const safeCompany = input.company.replace(/[\r\n]+/g, " ").slice(0, 120);
  const dashboardUrl = `${process.env.NEXTAUTH_URL}/admin/research`;
  const safe = {
    fullName: escapeHtml(input.fullName),
    requester: escapeHtml(input.requester),
    company: escapeHtml(safeCompany),
    jobTitle: escapeHtml(input.jobTitle),
    publication: escapeHtml(input.publication || "General research library"),
    researchInterest: escapeHtml(input.researchInterest),
    intendedUse: escapeHtml(input.intendedUse),
  };
  await config.transport.sendMail({
    from: config.from,
    to: recipients,
    subject: `Research access request from ${safeCompany}`,
    text: `New Womo Labs Research access request\n\nName: ${input.fullName}\nEmail: ${input.requester}\nOrganization: ${safeCompany}\nRole: ${input.jobTitle}\nPublication: ${input.publication || "General research library"}\n\nResearch interest:\n${input.researchInterest}\n\nIntended use:\n${input.intendedUse}\n\nReview request ${input.requestId}: ${dashboardUrl}`,
    html: `<div style="font-family:Arial,sans-serif;background:#f4f6f9;padding:32px;color:#0a0e1f"><div style="max-width:620px;margin:auto;background:#fff;border:1px solid #e5e7eb;border-radius:18px;padding:32px"><p style="font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#2563eb">Womo Labs Research · Access request</p><h1 style="font-size:26px;margin:14px 0 24px">${safe.fullName} requested publication access</h1><table style="width:100%;font-size:14px;line-height:1.6"><tr><td style="color:#64748b;width:130px">Email</td><td>${safe.requester}</td></tr><tr><td style="color:#64748b">Organization</td><td>${safe.company}</td></tr><tr><td style="color:#64748b">Role</td><td>${safe.jobTitle}</td></tr><tr><td style="color:#64748b">Publication</td><td>${safe.publication}</td></tr></table><div style="margin-top:24px;border-top:1px solid #e5e7eb;padding-top:20px"><strong>Research interest</strong><p style="color:#475569;line-height:1.65">${safe.researchInterest}</p><strong>Intended use</strong><p style="color:#475569;line-height:1.65">${safe.intendedUse}</p></div><a href="${dashboardUrl}" style="display:inline-block;margin-top:20px;background:#0a0e1f;color:#fff;text-decoration:none;padding:12px 20px;border-radius:999px">Review in Womo Labs</a></div></div>`,
  });
}

export async function notifyResearchDecision(input: { email: string; approved: boolean; note?: string | null; paperSlug?: string | null }) {
  const config = mailConfig();
  if (!config) return;

  await config.transport.sendMail({
    from: config.from,
    to: input.email,
    subject: input.approved ? "Your Womo Labs Research access is approved" : "Update on your Womo Labs Research request",
    text: input.approved
      ? `Your Womo Labs Research access is approved. Sign in with this email to open the secure reader: ${process.env.NEXTAUTH_URL}/login?callbackUrl=${encodeURIComponent(input.paperSlug ? `/research/papers/${input.paperSlug}` : "/research/library")}`
      : `Your Womo Labs Research request was not approved at this time.${input.note ? `\n\nReview note: ${input.note}` : ""}`,
  });
}
