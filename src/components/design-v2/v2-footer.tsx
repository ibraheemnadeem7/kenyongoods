// Design v2 footer: the same small print as v7 and v1, on the paper ground under a hairline.
export function V2Footer() {
  return (
    <footer className="border-t border-(--gg-line)">
      <div className="mx-auto flex max-w-[1264px] flex-col gap-1 px-4 py-8 text-[13px] text-(--gg-muted) sm:flex-row sm:justify-between sm:px-8">
        <p>Only for @kenyon.edu students.</p>
        <p>A Kenyon IPHS 484 project · Sample photos from Unsplash</p>
      </div>
    </footer>
  );
}
