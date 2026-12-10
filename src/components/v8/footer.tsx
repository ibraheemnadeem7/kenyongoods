import Link from "next/link";

// Small print (docs/feature-inventory.md section 3), plus the link to the impact page.
export function Footer() {
  return (
    <footer className="border-t border-km-line">
      <div className="mx-auto flex max-w-[1920px] flex-col gap-1 px-4 py-8 text-[14px] text-km-text-3 sm:flex-row sm:justify-between sm:px-10">
        <p>
          Only for @kenyon.edu students ·{" "}
          <Link href="/impact" className="font-medium text-km-ink underline-offset-4 hover:underline">
            Our impact
          </Link>
        </p>
      </div>
    </footer>
  );
}
