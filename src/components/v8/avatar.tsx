import { UserRound } from "lucide-react";

// A round profile photo, or the first initial on gray, or a person icon when the name isn't known yet.
export function Avatar({ name, photo, size }: { name: string; photo: string | null | undefined; size: number }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }}
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-km-fill font-medium text-km-ink"
    >
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element -- a Google photo URL or an uploaded data URL
        <img src={photo} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
      ) : name ? (
        name.charAt(0).toUpperCase()
      ) : (
        <UserRound style={{ width: size * 0.5, height: size * 0.5 }} />
      )}
    </span>
  );
}
