// The two public Supabase values from .env.local. Both are safe in the browser (CLAUDE.md rule 5:
// only NEXT_PUBLIC_ values in client code). If they're missing, sign-in shows "not switched on yet"
// instead of crashing.
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
export const supabaseConfigured = Boolean(supabaseUrl && supabaseKey);

// Demo mode for showing the app with the sample listings: `npm run dev:sample`. It only works under `npm run dev`
// (never in a build, so the live site always uses the database). Sign-in still works; listings, messages,
// profiles and ratings come from the sample data saved in this browser instead of Supabase.
export const sampleMode = process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_SAMPLE_DATA === "1";

// Whether the marketplace and profiles read and write Supabase (otherwise: the sample data).
export const liveData = supabaseConfigured && !sampleMode;
