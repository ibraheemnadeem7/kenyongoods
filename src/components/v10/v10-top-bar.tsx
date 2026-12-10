"use client";

import { BookOpen, Check, ChevronDown, MessageSquare, Package, Plus, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";

import { useProfiles } from "@/components/profile/profile-store";
import { ME } from "@/components/seller/seller-data";
import { V10Avatar } from "./v10-avatar";
import { useV9Counts } from "@/components/v9/use-v9-counts";
import { subjectOf, subjectOptions } from "@/lib/market/book-subjects";

import { useV10Base } from "./use-v10-base";
import type { V10Section } from "./v10-sidebar";
import { V10Wordmark } from "./v10-wordmark";

const ink = "#18181b";
const focus = "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--w-cta)";

// The /v3 top bar (2026-12-09), measured off olx.com.pk at 1280px and built to the same sizes in px (so it doesn't
// grow with /v3's bigger text): a 64px light purple band with the KenyonGoods.com logo on the left, then the tabs
// (Books, the home page, with a stack of books since 2026-12-09; All
// products; Free; the current one a white 56px tab with 24px top corners that flares out into the white row below
// with 16px curves at its foot, 2026-12-09) and on the right Messages, Your listings,
// your photo (or an underlined Login). Tab pictures: a mini fridge for All products and a gift for Free
// (public/v3/, from supplied photos, 2026-12-09); and a "+ SELL" pill in a three-colour ring; then 16px below, a 48px row (text 15px, which in Inter matches the letter height of OLX's 16px font; tab pictures 36px) with the
// subject picker (OLX's location box, 362px) and the search box (with "Only in Books"/"Only in Free" and a dark
// 110px Search button), both 1px dark borders with 4px corners. The rows are 1152px wide and centred (1376px from a 1440px-wide window).
// (OLX's category row under it was dropped on 2026-12-09.)
export function V10TopBar({ email, unread, active }: { email: string | null; unread: number; active: V10Section }) {
  const base = useV10Base();
  const router = useRouter();
  const params = useSearchParams();
  const { books } = useV9Counts();
  const { ready, person } = useProfiles();
  const me = ready ? person(ME) : null;
  const signedIn = !!email || process.env.NODE_ENV === "development";
  const [q, setQ] = useState("");
  const [only, setOnly] = useState(true);

  const subjects = subjectOptions(books.filter((b) => b.status !== "sold"));
  const urlQ = (params.get("q") ?? "").trim();
  const subject = active === "books" && urlQ && subjects.some((s) => s.key === urlQ.toUpperCase()) ? subjectOf(urlQ) : "";
  const scope = active === "books" ? "Books" : active === "free" ? "Free" : null;

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    const text = q.trim();
    if (!text) return;
    const enc = encodeURIComponent(text);
    router.push(only && scope === "Books" ? `${base || "/"}?q=${enc}` : only && scope === "Free" ? `${base}/browse?type=free&q=${enc}` : `${base}/browse?q=${enc}`);
  };

  const tabs: { key: V10Section; href: string; name: string; icon: ReactNode; text: string | null }[] = [
    {
      key: "books",
      href: base || "/",
      name: "Books",
      icon: <Image src="/v3/books.png" alt="" width={40} height={40} className="size-[36px] object-contain" />,
      text: "Books",
    },
    {
      key: "all",
      href: `${base}/browse`,
      name: "All products",
      icon: <Image src="/v3/all-products.png" alt="" width={40} height={40} className="size-[36px] object-contain" />,
      text: "All products",
    },
    {
      key: "free",
      href: `${base}/browse?type=free`,
      name: "Free",
      icon: <Image src="/v3/free.png" alt="" width={40} height={40} className="size-[36px] object-contain" />,
      text: "Free",
    },
  ];

  const iconBtn = "relative flex size-[40px] items-center justify-center rounded-full transition-colors hover:bg-white/70";

  return (
    <header className="bg-white" style={{ color: ink }}>
      {/* Band: tabs and account */}
      <div className="bg-[#ece8fb] px-4">
        <div className="mx-auto flex h-[64px] max-w-[1152px] min-[90rem]:max-w-[1376px] items-end">
          <Link href={base || "/"} aria-label="KenyonGoods.com, home" className={`mr-[20px] flex h-full shrink-0 items-center ${focus}`}>
            <V10Wordmark />
          </Link>
          <nav aria-label="Market" className="flex h-full items-end max-md:hidden">
            {tabs.map((t) => {
              const on = active === t.key;
              return (
                <Link
                  key={t.name}
                  href={t.href}
                  aria-label={t.text ? undefined : t.name}
                  aria-current={on ? "page" : undefined}
                  className={`relative flex h-[56px] shrink-0 items-center gap-[10px] rounded-t-[24px] px-[20px] text-[15px] font-bold leading-none transition-colors ${
                    on
                      ? "bg-white max-md:bg-transparent max-md:before:hidden max-md:after:hidden before:pointer-events-none before:absolute before:bottom-0 before:left-[-16px] before:size-[16px] before:bg-[radial-gradient(circle_at_0_0,#ece8fb_16px,#fff_16.5px)] after:pointer-events-none after:absolute after:bottom-0 after:right-[-16px] after:size-[16px] after:bg-[radial-gradient(circle_at_100%_0,#ece8fb_16px,#fff_16.5px)]"
                      : "hover:bg-white/50"
                  } ${focus}`}
                >
                  {t.icon}
                  {t.text ? <span>{t.text}</span> : null}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex h-full items-center gap-[8px] sm:gap-[20px]">
            <span className="flex items-center gap-[4px]">
              <Link href={`${base}/messages`} aria-label={unread ? `Messages, ${unread} unread` : "Messages"} className={`${iconBtn} ${focus}`}>
                <MessageSquare className="size-[22px]" strokeWidth={1.75} aria-hidden="true" />
                {unread ? (
                  <span className="absolute right-[3px] top-[3px] flex min-w-[16px] items-center justify-center rounded-full bg-red-600 px-[4px] text-[10px] font-semibold leading-[16px] text-white">
                    {unread > 9 ? "9+" : unread}
                  </span>
                ) : null}
              </Link>
              <Link href={`${base}/sell`} aria-label="Your listings" title="Your listings" className={`${iconBtn} max-sm:hidden ${focus}`}>
                <Package className="size-[22px]" strokeWidth={1.75} aria-hidden="true" />
              </Link>
              {signedIn ? (
                <Link href={`${base}/u/me`} aria-label="Your profile" className={`ml-[4px] flex items-center gap-[2px] rounded-full ${focus}`}>
                  <V10Avatar name={me?.name ?? "You"} photo={me?.photo} size={36} />
                  <ChevronDown className="size-[18px] max-sm:hidden" aria-hidden="true" />
                </Link>
              ) : (
                <Link
                  href={`/login?next=${base || "/"}`}
                  className={`ml-[4px] rounded-sm text-[15px] font-bold underline decoration-2 underline-offset-[6px] ${focus}`}
                >
                  Login
                </Link>
              )}
            </span>
            <Link
              href={`${base}/sell/new`}
              className={`rounded-full bg-[conic-gradient(var(--w-free)_0deg_55deg,var(--w-brand)_55deg_175deg,#f2c14e_175deg_320deg,var(--w-free)_320deg)] p-[5px] ${focus}`}
            >
              <span className="flex h-[36px] items-center gap-[6px] rounded-full bg-white px-[12px] text-[14px] sm:px-[18px] font-bold tracking-[0.02em]">
                <Plus className="size-[18px]" strokeWidth={3.25} aria-hidden="true" />
                SELL
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Phones: the three tabs as pills under the band, which has the logo and account */}
      <nav aria-label="Market" className="flex gap-[8px] bg-[#ece8fb] px-4 pb-[10px] md:hidden">
        {tabs.map((t) => (
          <Link
            key={t.name}
            href={t.href}
            aria-current={active === t.key ? "page" : undefined}
            className={`flex h-[36px] items-center gap-[8px] rounded-full px-[12px] text-[14px] font-bold ${active === t.key ? "bg-white" : "bg-white/50"} ${focus}`}
          >
            <span className="[&_img]:size-[26px]!">{t.icon}</span>
            {t.text}
          </Link>
        ))}
      </nav>

      {/* Subject picker and search */}
      <div className="border-b border-[#d4d4d8] px-4 pb-[15px] pt-[16px]">
        <div className="mx-auto flex max-w-[1152px] min-[90rem]:max-w-[1376px] flex-col gap-[12px] md:flex-row md:gap-[16px]">
          <label className="relative block md:w-[362px] md:shrink-0">
            <span className="sr-only">Subject</span>
            <BookOpen className="pointer-events-none absolute left-[16px] top-1/2 size-[20px] -translate-y-1/2 text-(--w-brand)" aria-hidden="true" />
            <select
              value={subject}
              onChange={(e) => router.push(e.target.value ? `${base || "/"}?q=${encodeURIComponent(e.target.value)}` : base || "/")}
              className="h-[48px] w-full appearance-none rounded-[4px] border border-[#18181b] bg-white pl-[48px] pr-[44px] text-[15px] outline-none focus-visible:ring-2 focus-visible:ring-(--w-cta)"
            >
              <option value="">All subjects</option>
              {subjects.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label} ({s.count})
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-[16px] top-1/2 size-[22px] -translate-y-1/2" strokeWidth={1.75} aria-hidden="true" />
          </label>

          <form role="search" onSubmit={search} className="flex h-[48px] w-full min-w-0 md:flex-1">
            <label className="flex min-w-0 flex-1 items-center rounded-l-[4px] border border-r-0 border-[#18181b] bg-white focus-within:ring-2 focus-within:ring-(--w-cta)">
              <span className="sr-only">Search</span>
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Find books, furniture and more…"
                className="h-full min-w-0 flex-1 bg-transparent px-[16px] text-[15px] outline-none placeholder:text-[#71717a] [&::-webkit-search-cancel-button]:hidden"
              />
              {scope ? (
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={only}
                  onClick={() => setOnly(!only)}
                  className={`mr-[16px] hidden shrink-0 items-center gap-[10px] text-[14px] sm:flex ${focus}`}
                >
                  <span
                    className={`flex size-[22px] items-center justify-center rounded-[4px] ${only ? "bg-[#18181b] text-white" : "border-2 border-[#18181b] bg-white"}`}
                  >
                    {only ? <Check className="size-[16px]" strokeWidth={3} aria-hidden="true" /> : null}
                  </span>
                  Only in {scope}
                </button>
              ) : null}
            </label>
            <button
              type="submit"
              className={`flex w-[110px] shrink-0 items-center justify-center gap-[10px] rounded-r-[4px] bg-[#18181b] text-[16px] font-bold text-white hover:bg-[#27272a] max-sm:w-[56px] ${focus}`}
            >
              <Search className="size-[22px]" strokeWidth={2} aria-hidden="true" />
              <span className="max-sm:sr-only">Search</span>
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
