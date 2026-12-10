import { BadgeCheck } from "lucide-react";

// A purple check after a name. Everyone signs in with kenyon.edu, so everyone has it.
export function V10VerifiedBadge({ size = 16 }: { size?: number }) {
  return (
    <span title="Verified Kenyon student" className="inline-flex shrink-0 text-(--w-brand)">
      <BadgeCheck style={{ width: size, height: size }} aria-hidden="true" />
      <span className="sr-only">Verified Kenyon student</span>
    </span>
  );
}
