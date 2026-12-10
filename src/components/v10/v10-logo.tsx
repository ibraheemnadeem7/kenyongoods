import { Leaf } from "lucide-react";
import Link from "next/link";

import { useV10Base } from "./use-v10-base";
import { v } from "./v10-ui";

// The v10 logo: a small purple square with a leaf, "KenyonGoods" and "Kenyon College" under it (shadcn's team-switcher look).
export function V10Logo({ small = false }: { small?: boolean }) {
  const base = useV10Base();
  return (
    <Link href={base || "/"} className={`flex items-center gap-2.5 rounded-md ${v.focus}`}>
      <span className="flex size-8 items-center justify-center rounded-lg bg-(--w-brand) text-white">
        <Leaf className="size-4" aria-hidden="true" />
      </span>
      <span className="grid leading-tight">
        <span className="text-sm font-semibold text-zinc-900">KenyonGoods</span>
        {small ? null : <span className="text-xs text-zinc-500">Kenyon College</span>}
      </span>
    </Link>
  );
}
