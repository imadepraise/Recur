# Recur architecture

## Application surfaces
- Customer app: dashboard, subscriptions, billing calendar, discovery inbox, reminders, cancellation guidance and settings.
- Admin app: service directory, official-domain allowlists, LinkWatch review queue, user support, monitoring and audit history.

## Discovery Engine
Use independent adapters for manual entry, CSV imports, email receipts after explicit OAuth consent, financial providers where supported, and recurring-transaction analysis. All automated findings become `subscription_candidates`; users must confirm before they become subscriptions. Minimize retained email/financial evidence and provide disconnect/revoke controls.

## LinkWatch
Maintain official service domains and approved links. A trusted scheduled worker checks approved URLs and records status, redirects and page fingerprints. Changes create proposed versions for admin review. Do not publish a replacement merely because a URL redirects. Production crawling must defend against SSRF, localhost/private IPs, DNS rebinding, redirect abuse, oversized responses, timeouts and request-rate abuse.

## KeepAlive
Monitor real app/database health, failed operations and scheduled-job execution. Track genuine app activity and alert on inactivity risk. It is not a guarantee against Supabase Free pausing.

## Database
`profiles`, `services`, `subscriptions`, `billing_events`, `subscription_candidates`, `discovery_consents`, `cancellation_links`, `link_check_events`, `admin_audit_log`.

## Security
Use RLS on user data, `auth.uid()` ownership checks, cookie-based SSR sessions and server-only secrets. Admin roles are assigned only through trusted administrative action.
