/**
 * Sanitises the `next` redirect target (open-redirect protection, ARCHITECTURE section 4.4).
 * Only same-origin RELATIVE paths are allowed: must start with a single "/", never "//", "/\", a scheme, control characters or an encoded form of those.
 * Anything else falls back to `fallback`.
 */
export function safeNext(raw: unknown, fallback = '/'): string {
  if (typeof raw !== 'string' || raw.length === 0 || raw.length > 2000) return fallback;
  let decoded = raw;
  try {
    // A double-encoded "//" must not slip through, so also inspect the decoded form.
    decoded = decodeURIComponent(decodeURIComponent(raw));
  } catch {
    return fallback;
  }
  for (const v of [raw, decoded]) {
    if (!v.startsWith('/') || v.startsWith('//') || v.startsWith('/\\')) return fallback;
    if (/[\u0000-\u001f\u007f\\]/.test(v)) return fallback;
    if (/^\/+[a-z][a-z0-9+.-]*:/i.test(v)) return fallback;
  }
  return raw;
}

export const loginUrlFor = (target: string): string => `/login?next=${encodeURIComponent(safeNext(target))}`;
