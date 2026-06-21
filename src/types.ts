// Mirrors how answers map to taste_profiles. food_philosophy, worth_it_factors,
// and travel_distance are promoted columns; discovery_balance rides in the
// `extra` JSONB column (no schema change needed).
export interface Answers {
  food_philosophy: string | null;
  worth_it_factors: string[];
  discovery_balance: string | null;
  travel_distance: string | null;
}

// A partial patch sent to the edge function after each step advance.
export interface ProfilePatch {
  food_philosophy?: string;
  worth_it_factors?: string[];
  travel_distance?: string;
  extra?: Record<string, unknown>;
  last_step?: number;
  completed_at?: string;
}
