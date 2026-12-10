// A person's photo, or their first initial on lilac (like the account button). Fills `size` px.
export function Avatar({ name, photo, size = 40, className = "" }: { name: string; photo: string | null; size?: number; className?: string }) {
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  const box = { width: size, height: size };
  if (photo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- a Google photo URL or an uploaded data URL
      <img src={photo} alt="" style={box} referrerPolicy="no-referrer" className={`shrink-0 rounded-full object-cover ring-1 ring-black/[0.06] ${className}`} />
    );
  }
  return (
    <span aria-hidden="true" style={{ ...box, fontSize: Math.round(size * 0.42) }} className={`flex shrink-0 items-center justify-center rounded-full bg-[#ede5ff] font-semibold text-[#5b21b6] ${className}`}>
      {initial}
    </span>
  );
}
