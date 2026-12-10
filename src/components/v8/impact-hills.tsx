// The hills at the bottom of the impact page: the bottom strip of the hero illustration (public/impact), so the
// page ends on the same campus scene it starts with. Decoration only.
export function ImpactHills() {
  return (
    <div
      aria-hidden="true"
      className="mt-20 h-[150px] w-full bg-[url(/impact/hero-wide.webp)] bg-cover bg-bottom sm:h-[220px]"
    />
  );
}
