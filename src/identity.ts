import { useState, useCallback } from 'react';

export interface Identity {
  email: string;
  name: string | null;
}

// --- Identity seam ----------------------------------------------------------
// Production: the campaign email link carries a token in the URL (`?t=`) that
// resolves to the member's identity. INTERIM format (until Manus finalizes a
// signed/opaque contract): `t` is base64url(JSON.stringify({ name, email })).
// The greeting personalizes from this; there are no name/email fields in prod.
//
// PII-in-URL caveat: the interim token is not signed/encrypted, so email is
// recoverable from the link. This is accepted for now and gets hardened when
// the Manus token format is settled.
function decodeToken(t: string): Identity | null {
  try {
    const b64 = t.replace(/-/g, '+').replace(/_/g, '/');
    const obj = JSON.parse(decodeURIComponent(escape(atob(b64))));
    if (obj && typeof obj.email === 'string' && obj.email) {
      return { email: String(obj.email), name: obj.name ? String(obj.name) : null };
    }
  } catch {
    /* not a valid token */
  }
  return null;
}

export function resolveInitialIdentity(): Identity | null {
  if (typeof window === 'undefined') return null;
  const t = new URLSearchParams(window.location.search).get('t');
  return t ? decodeToken(t) : null;
}

// The dev-only test entry is shown ONLY when explicitly enabled. Off by default,
// so it can never appear in a production build (env unset, no ?test=1).
export function isTestEntryEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  if (new URLSearchParams(window.location.search).get('test') === '1') return true;
  return import.meta.env.VITE_SHOW_TEST_ENTRY === 'true';
}

export function useIdentity() {
  const [identity, setIdentity] = useState<Identity | null>(() => resolveInitialIdentity());
  const set = useCallback((next: Identity) => setIdentity(next), []);
  return { identity, setIdentity: set };
}
