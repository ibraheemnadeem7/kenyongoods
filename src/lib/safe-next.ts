// Where to send someone after sign-in. The value comes from the address (?next=/sell), so only
// same-site paths are allowed: it must start with one "/" (not "//" or "/\", which can point at
// another site) and must not loop back to /login or /auth. Anything else becomes "/".
export function safeNext(raw: string | string[] | null | undefined): string {
  const v = Array.isArray(raw) ? raw[0] : raw;
  const ok =
    !!v && v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/\\") && !v.startsWith("/login") && !v.startsWith("/auth");
  return ok ? v : "/";
}
