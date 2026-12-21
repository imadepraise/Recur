/**
 * Basic allowlist validation for a proposed LinkWatch URL.
 * This does not fetch the URL and is not, by itself, sufficient to secure a crawler.
 */
export function validateCancellationUrl(candidate: string, officialDomains: string[]) {
  let url: URL;
  try { url = new URL(candidate); }
  catch { return { ok: false as const, reason: "Invalid URL." }; }

  if (url.protocol !== "https:") return { ok: false as const, reason: "HTTPS is required." };
  if (url.username || url.password) return { ok: false as const, reason: "Embedded credentials are not allowed." };

  const host = url.hostname.toLowerCase().replace(/\\.$/, "");
  const allowed = officialDomains.some((domain) => {
    const d = domain.toLowerCase().replace(/^www\\./, "").replace(/\\.$/, "");
    return host === d || host.endsWith(`.${d}`);
  });
  if (!allowed) return { ok: false as const, reason: "Host is not on the service's approved domain list." };

  url.hash = "";
  return { ok: true as const, normalizedUrl: url.toString() };
}
