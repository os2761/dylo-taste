// Supabase Edge Function: taste
// Capture endpoint for the Dylo Taste Profile campaign page (apps/taste).
// The browser talks ONLY to this function — it uses the service_role key
// server-side and never exposes it. Writes land in the Kofiak project's
// taste_members / taste_profiles tables.
//
// Deploy:  supabase functions deploy taste --no-verify-jwt
//   (intentionally public; this page has no login.)
//
// ⚠️ SECURITY — HARDEN BEFORE PUBLIC LAUNCH:
// While the campaign link contract (Manus integration) is undecided, this
// endpoint accepts { email, name } directly, so anyone could POST an arbitrary
// email. That is acceptable ONLY for closed testing. Before any public launch,
// the real link contract (opaque token / encrypted payload) must become the
// auth gate in front of this handler. See apps/taste/README.md.
//
// One action:
//   POST { email, name, patch } -> upsert member by email, save profile patch.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, // server-side only
);

// Lock CORS to the campaign web origin. Defaults permissively for local dev;
// set TASTE_ALLOWED_ORIGIN to the deployed origin in production.
const ALLOWED_ORIGIN = Deno.env.get('TASTE_ALLOWED_ORIGIN') ?? '*';

const cors = {
  'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'content-type': 'application/json' },
  });
}

// Exactly what the client may write into taste_profiles.
const ALLOWED_PATCH_FIELDS = new Set([
  'food_philosophy',
  'worth_it_factors',
  'tradeoff',
  'travel_distance',
  'atmosphere_reactions',
  'extra',
  'last_step',
  'completed_at',
]);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  let payload: { email?: unknown; name?: unknown; patch?: Record<string, unknown> };
  try {
    payload = await req.json();
  } catch {
    return json({ error: 'invalid_json' }, 400);
  }

  const email = String(payload.email ?? '').trim().toLowerCase();
  const name = payload.name == null ? null : String(payload.name).trim() || null;
  const patch = payload.patch ?? {};

  if (!EMAIL_RE.test(email)) return json({ error: 'invalid_email' }, 400);

  try {
    // Upsert-by-email: self-provision the member (founding member) and keep
    // the latest name we were given. Returns the member id we key the profile on.
    const { data: member, error: memberErr } = await supabase
      .from('taste_members')
      .upsert({ email, name }, { onConflict: 'email' })
      .select('id')
      .single();
    if (memberErr || !member) {
      console.error('[taste] member upsert failed', memberErr);
      return json({ error: 'member_upsert_failed' }, 400);
    }

    // Whitelist exactly what the client may write into the profile.
    const clean: Record<string, unknown> = {
      member_id: member.id,
      updated_at: new Date().toISOString(),
    };
    for (const [k, v] of Object.entries(patch)) {
      if (ALLOWED_PATCH_FIELDS.has(k)) clean[k] = v;
    }

    const { error: profileErr } = await supabase
      .from('taste_profiles')
      .upsert(clean, { onConflict: 'member_id' });
    if (profileErr) {
      console.error('[taste] profile upsert failed', profileErr);
      return json({ error: profileErr.message }, 400);
    }

    return json({ ok: true });
  } catch (e) {
    console.error('[taste] failed', e);
    return json({ error: String(e) }, 500);
  }
});
