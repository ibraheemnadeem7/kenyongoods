import { BadgeCheck } from "lucide-react";

// A black check after a name (docs/theme-spec-v8.md 5.17). Everyone signs in with kenyon.edu, so everyone has it.
export function VerifiedBadge({ size = 16 }: { size?: number }) {
  return (
    <span title="Verified Kenyon student" className="inline-flex shrink-0 text-km-ink">
      <BadgeCheck style={{ width: size, height: size }} aria-hidden="true" />
      <span className="sr-only">Verified Kenyon student</span>
    </span>
  );
}
