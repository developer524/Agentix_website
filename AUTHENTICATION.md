# Agentix authentication and research access

This application uses Auth.js, PostgreSQL, and Prisma. Authentication supports Google Workspace, Microsoft Entra ID, and optional SMTP magic links. Authorization is enforced on the server and backed by database roles—not by hidden UI elements.

## Local setup

1. Copy `.env.example` to `.env.local` and fill in `DATABASE_URL`, `NEXTAUTH_SECRET`, and at least one identity provider.
2. Generate the client: `npm run db:generate`.
3. Apply migrations: `npm run db:deploy` (or `npm run db:migrate` while developing).
4. Seed placeholder papers: `npm run db:seed`.
5. Start the app: `npm run dev`.

For local UI development only, set `AUTH_DEV_BYPASS=true` and use a non-personal work email. This provider is excluded automatically in production.

## OAuth callback URLs

- Google: `https://YOUR_DOMAIN/api/auth/callback/google`
- Microsoft Entra ID: `https://YOUR_DOMAIN/api/auth/callback/azure-ad`

For local development, replace the origin with `http://localhost:3000`.

## Access policy

- Common personal email providers are blocked in `src/lib/work-email.ts`.
- Set `ALLOWED_WORK_EMAIL_DOMAINS` to enforce a strict company-domain allowlist.
- Set `BLOCKED_EMAIL_DOMAINS` to add domains to the built-in blocklist.
- With `REQUIRE_EMAIL_DOMAIN_ALLOWLIST=true`, company domains must be approved in `/admin/research` or listed in `ALLOWED_WORK_EMAIL_DOMAINS`.
- Recognized academic suffixes such as `.edu` and `.ac.uk` are accepted; the list is configurable through `EDUCATIONAL_EMAIL_SUFFIXES`.
- `ADMIN_EMAILS` promotes matching verified accounts to administrator on sign-in.
- Research routes query the database for current access, so an approval or revocation takes effect independently of cached UI state.

## Approval lifecycle

1. A visitor previews a publication and submits `/research/request` with their institutional email, organization, role, research interest, and intended use. An account is not required at this stage.
2. Reviewers receive the complete request privately when SMTP and `RESEARCH_REVIEW_EMAILS` are configured. Reviewer addresses are never displayed on the public site.
3. An administrator reviews `/admin/research` and approves or rejects the specific publication request.
4. Approval writes an audit record and sends the requester a sign-in link; it never emails the publication or a permanent publication URL.
5. On the requester's first verified sign-in, the approved request is linked to that identity and a least-privilege grant is created for the requested publication only.
6. The approved reader opens the paper on its own protected viewer route. Revocation is enforced on the next server request.

## Publication reader

- Public visitors receive only preview paragraphs; full sections are selected on the server after the database access check.
- Paper requests record the selected publication slug, and the admin dashboard shows the requested title.
- Approval creates a least-privilege grant for that publication only; requesting one paper does not unlock the entire library.
- Approved readers render as HTML without a public PDF URL or download control.
- Every approved paper carries a repeated watermark containing `AGENTIX` and the viewer's verified email.
- Common save, print, view-source keyboard shortcuts and context menus are deterred, and print CSS removes the paper body.
- Browser controls are deterrents, not DRM. A user who can see content can still photograph or capture the screen. Personalized watermarking, audit logs, contractual terms, and access revocation are the meaningful controls.
- Readers must accept the current confidential-access terms before the protected viewer starts.
- Publication grants expire after seven days by default, allow three registered devices, and allow two concurrent active viewers. These limits live on each grant so an administrator can adjust them later.
- The protected viewer uses an HTTP-only, same-site device cookie. Authorization grants are never stored in `localStorage`.
- Sessions re-check the active grant on telemetry requests, become stale after inactivity, and the viewer signs the reader out after fifteen minutes without interaction.
- Multiple low-opacity watermarks show the reader name, masked email, access ID, Eastern timestamp, and confidentiality label. Their positions change every 15–30 seconds.

## Identity storage and readership analytics

- User profiles, OAuth account references, verified organization domains, access requests, grants, and audit records are stored in PostgreSQL.
- OAuth provider tokens are stored only when supplied by the provider and are never exposed to the browser UI.
- `lastLoginAt` is updated after successful authentication.
- Research telemetry records catalog views, previews, request starts/submissions, and approved full-paper opens.
- Protected-view sessions record active-tab time, visible pages, time per visible page, furthest page, completion percentage, and session timestamps.
- Copy, print, save/source shortcut, and developer-tools shortcut attempts are recorded as security signals. These signals are useful for review but are not proof that copying, recording, or developer tools occurred.
- Approximate country may be recorded from a trusted hosting-provider header. IP addresses are HMAC-hashed before storage; raw IP addresses are not retained by the application.
- Authenticated events are linked to the user. Anonymous events use an HMAC hash of the forwarded IP for short-window deduplication; raw IP addresses are not stored in the telemetry table.
- `/admin/research` shows users, last login, paper grants, event totals, recent readers, requests, and approved organization domains.
- Run `npm run telemetry:prune` on a scheduled job. Retention defaults to 365 days and is controlled by `TELEMETRY_RETENTION_DAYS`.

## Production checklist

- Use a managed PostgreSQL database with TLS and automated backups.
- Apply `prisma migrate deploy` during deployment before serving application traffic.
- Store all secrets in the hosting provider's encrypted environment settings.
- Configure OAuth consent screens and exact production callback URLs.
- Use a verified Agentix sending domain with SPF, DKIM, and DMARC for authentication and review email.
- Keep `AUTH_DEV_BYPASS=false` in production.
- Add a distributed rate limiter (for example, managed Redis) at the edge if the deployment receives untrusted high-volume traffic.
- Put the admin area behind MFA-capable Google Workspace or Microsoft Entra accounts and keep the administrator allowlist minimal.
- Review admin membership and audit logs regularly.
- Render real papers into server-authorized viewer pages or private, per-page assets. If private object storage is used, issue very short-lived, user-bound URLs and never place an original PDF in `public/`.
- Add a consent notice for security and readership analytics, document retention, and honor applicable deletion/access requests.
