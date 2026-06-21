// Onboarding copy. Sourced from the user's content spec; no em-dashes in
// user-facing text (repo rule).

export interface Option {
  v: string;
  t: string;
  d: string;
}

// Step 1: how important is what they serve vs the overall experience.
export const STEP1_OPTIONS: Option[] = [
  {
    v: 'craft',
    t: 'The food or drink is the main reason I go',
    d: "I'll choose exceptional craft even when the setting is simple.",
  },
  {
    v: 'balanced',
    t: 'They matter equally',
    d: 'I want both a strong product and a place I enjoy being in.',
  },
  {
    v: 'experience',
    t: 'The overall experience matters most',
    d: 'The food or drink should be genuinely good, but atmosphere, hospitality, and how the place feels carry more weight.',
  },
];

// Step 2: what makes a place worth your time (pick exactly 2).
export const STEP2_OPTIONS: Option[] = [
  { v: 'craft', t: 'Exceptional craft', d: 'What they make is executed at a genuinely high level.' },
  {
    v: 'ingredients',
    t: 'Great ingredients',
    d: 'The quality and sourcing of the ingredients are reflected in what you experience.',
  },
  {
    v: 'distinctive',
    t: 'A distinctive point of view',
    d: 'The place has a clear identity and makes deliberate choices about what it offers and how the experience comes together.',
  },
  { v: 'authenticity', t: 'Authenticity', d: 'It feels genuine and committed to what it claims to be.' },
  {
    v: 'place',
    t: 'A strong sense of place',
    d: 'It reflects its neighborhood, city, culture, or community.',
  },
  {
    v: 'hospitality',
    t: 'Thoughtful hospitality',
    d: 'The experience feels welcoming, attentive, and considered.',
  },
];

// Step 3: how to balance fit and discovery.
export const STEP3_OPTIONS: Option[] = [
  {
    v: 'stay_close',
    t: 'Stay close to what I already love',
    d: 'Prioritize the places most likely to match my taste.',
  },
  {
    v: 'mostly_matches',
    t: 'Mostly strong matches, with a few surprises',
    d: 'Keep the recommendations relevant, but help me discover something new.',
  },
  {
    v: 'stretch',
    t: 'Show me what I might not find on my own',
    d: "I'm open to being stretched when a place is genuinely worth discovering.",
  },
];

// Step 4: how much effort for the right place.
export const STEP4_OPTIONS: Option[] = [
  { v: 'convenient', t: 'Keep it convenient', d: 'Prioritize strong places nearby.' },
  { v: 'detour', t: 'A worthwhile detour', d: "I'll go farther when the difference is meaningful." },
  {
    v: 'crosstown',
    t: 'Cross town for somewhere special',
    d: "I'm willing to make a deliberate trip when a place feels genuinely worth it.",
  },
  {
    v: 'outing',
    t: 'Build an outing around it',
    d: 'The right place can become the reason for the day.',
  },
];

// The shareable quiz/funnel entry point (top of funnel), not the per-recipient page.
export const SHARE_URL = 'https://realfoodie.co/';
