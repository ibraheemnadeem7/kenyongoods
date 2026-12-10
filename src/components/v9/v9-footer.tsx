import { Leaf } from "lucide-react";
import Link from "next/link";

// Small print under every page (docs/feature-inventory.md section 3), in the v9 look.
export function V9Footer() {
  return (
    <footer className="border-t border-(--w-line)">
      <div className="flex flex-col gap-1 px-4 py-8 text-[14px] text-(--w-muted) sm:flex-row sm:justify-between sm:px-8">
        <p className="flex flex-wrap items-center gap-x-1.5">
          <Leaf className="size-4 text-(--w-free)" aria-hidden="true" />
          <span className="font-medium text-(--w-free)">Reuse before you toss.</span> Only for @kenyon.edu students ·{" "}
          <Link href="/impact" className="font-semibold text-(--w-link) underline-offset-4 hover:underline">
            Our impact
          </Link>
        </p>
      </div>
    </footer>
  );
}
