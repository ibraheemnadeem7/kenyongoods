"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useMarket } from "@/components/market/market-store";
import { useProfiles } from "@/components/profile/profile-store";
import { ME } from "@/components/seller/seller-data";
import { unreadIn } from "@/components/market/thread-types";

import { Avatar } from "./avatar";
import { SideMenu } from "./side-menu";
import { ui } from "./ui";

// The seller console's left menu (docs/theme-spec-v8.md section 6, /sell): you and what you've earned, New listing,
// then Listings, Messages (from buyers) and Dashboard.
export function SellerMenu() {
  const path = usePathname();
  const { now, listings, threads } = useMarket();
  const { ready, person } = useProfiles();
  const mine = listings.filter((l) => l.sellerId === ME);
  const loaded = now !== null;
  const unread = threads.filter((t) => t.role === "selling").reduce((n, t) => n + unreadIn(t), 0);
  const earned = mine.reduce((n, l) => n + (l.soldFor ?? 0), 0);
  const me = ready ? person(ME) : null;
  const onMessages = path.startsWith("/sell/messages");
  const onDashboard = path.startsWith("/sell/dashboard");

  return (
    <SideMenu
      label="Seller"
      header={
        <div className="flex items-center gap-3">
          <Avatar name={me && me.name !== "You" ? me.name : ""} photo={me?.photo} size={40} />
          <div>
            <p className="text-[18px] font-medium">Your listings</p>
            <p className="text-[14px] tabular-nums text-km-text-3">{loaded ? `Earned $${earned}` : " "}</p>
          </div>
        </div>
      }
      top={
        <Link href="/sell/new" className={`${ui.primaryPill} lg:w-full`}>
          <Plus className="size-5" strokeWidth={2.5} aria-hidden="true" />
          New listing
        </Link>
      }
      items={[
        { key: "listings", label: "Listings", href: "/sell", on: !onMessages && !onDashboard, count: loaded ? mine.length : undefined },
        { key: "messages", label: "Messages", href: "/sell/messages", on: onMessages, count: loaded ? unread : undefined, badge: true },
        { key: "dashboard", label: "Dashboard", href: "/sell/dashboard", on: onDashboard },
      ]}
    />
  );
}
