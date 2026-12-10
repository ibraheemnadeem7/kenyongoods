// v7 (same as v6): small print. The price rule now lives under the results header, not here.
export function V7Footer() {
  return (
    <footer className="border-t border-black/[0.06]">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-1 px-4 py-8 text-[13px] text-[#5c566b] sm:flex-row sm:justify-between sm:px-6">
        <p>Only for @kenyon.edu students.</p>
        <p>A Kenyon IPHS 484 project · Sample photos from Unsplash</p>
      </div>
    </footer>
  );
}
