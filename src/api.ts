import type { Identity } from './identity';
import type { ProfilePatch } from './types';

const FN_URL = import.meta.env.VITE_TASTE_FN_URL as string | undefined;

// Fire-and-forget incremental save. Identity (email/name) and the patch travel
// in the POST body — never the URL. Optimistic UI: this never throws to the
// caller; on failure it retries once quietly, then gives up so the user keeps
// moving. A dropped save loses at most one step's delta, not the whole session.
export async function savePatch(identity: Identity, patch: ProfilePatch): Promise<void> {
  if (!FN_URL) {
    console.warn('[taste] VITE_TASTE_FN_URL is not set; skipping save', patch);
    return;
  }

  const body = JSON.stringify({ email: identity.email, name: identity.name, patch });

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(FN_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body,
      });
      if (res.ok) return;
      console.warn('[taste] save returned', res.status);
    } catch (err) {
      console.warn('[taste] save failed', err);
    }
  }
}
