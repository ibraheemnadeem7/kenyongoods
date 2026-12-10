import { BadgeCheck } from "lucide-react";

// Everyone signs in with a kenyon.edu Google account (the database trigger enforces it), so everyone gets this.
export function VerifiedBadge({ small = false }: { small?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-[#e8f5ee] font-semibold text-[#14653a] ${small ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-[12px]"}`}>
      <BadgeCheck className={small ? "size-3" : "size-3.5"} aria-hidden="true" />
      Verified Kenyon student
    </span>
  );
}
