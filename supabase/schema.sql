-- ============================================================
-- DYLO TASTE PROFILE — campaign capture tables
-- Lives in the existing Kofiak Supabase project, namespaced with
-- a `taste_` prefix so it never mingles with the coffee app tables.
--
-- The browser uses the ANON key but NEVER touches these tables.
-- All writes go through the `taste` Edge Function using the
-- service_role key, which validates input first.
-- So: RLS ON, NO anon policies. service_role bypasses RLS.
-- ============================================================

-- People who entered the funnel. Self-provisioned (upsert-by-email)
-- by the Edge Function on first save. Email is the natural key that
-- ties a member to whatever the Manus campaign captured.
create table if not exists public.taste_members (
  id                 uuid primary key default gen_random_uuid(),
  email              text unique not null,
  name               text,
  is_founding_member boolean default true,
  source             text default 'foodie_test_campaign',
  created_at         timestamptz default now()
);

-- The taste profile itself. jsonb where the question set may still
-- shift; promoted columns for the fields we segment on.
create table if not exists public.taste_profiles (
  member_id            uuid primary key references public.taste_members(id) on delete cascade,

  -- Step 1: how they think about food  (craft | balanced | experience)
  food_philosophy      text,

  -- Step 3: top 3 of what makes a place worth it (array of slugs)
  worth_it_factors     text[],

  -- Step 4: the tradeoff they picked (single slug)
  tradeoff             text,

  -- Step 5: travel willingness  (nearby | crosstown | plan | detour)
  travel_distance      text,

  -- Step 2: raw atmosphere reactions — store the SIGNAL, derive axes later.
  -- [{ "image_id": "atm_1", "reaction": "love" | "skip" }, ... ]
  atmosphere_reactions jsonb default '[]'::jsonb,

  -- everything else / future questions live here, no migration needed
  extra                jsonb default '{}'::jsonb,

  -- progress tracking so partial completions are saved + analyzable
  last_step            int default 0,
  completed_at         timestamptz,
  updated_at           timestamptz default now()
);

-- ============================================================
-- ROW LEVEL SECURITY — lock the anon key out entirely.
-- (No policies created => anon/authenticated can do nothing.
--  The service_role used by the Edge Function bypasses RLS.)
-- ============================================================
alter table public.taste_members  enable row level security;
alter table public.taste_profiles enable row level security;
