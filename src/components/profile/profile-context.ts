"use client";

import { createContext } from "react";

import type { GoogleInfo, MyProfile, Person, ProfileEvent, Rating, ReportReason, Role, Sale, Summary } from "./people";

// Profiles, ratings, review replies and reports, and blocks, as every page sees them. Filled in by the Supabase
// version (live-profile-store.tsx) when the app has its keys, otherwise by the sample one (sample-profile-store.tsx).

// What a trade you can still rate needs: who, in which role, and by when.
export type ToRate = { sale: Sale; otherId: string; otherRole: Role; deadline: number };

export type ProfileStore = {
  ready: boolean;
  me: MyProfile;
  google: GoogleInfo;
  setGoogle: (g: GoogleInfo) => void;
  knows: (id: string) => boolean; // you, someone with a profile, or a name the market mentions
  person: (id: string) => Person; // anyone, including you (ME), with fallbacks for people we know only by name. No photo: their default avatar
  myAvatar: string; // your default avatar (what you show without a photo), from your real id
  sales: Sale[];
  ratings: Rating[];
  summary: (id: string, role: Role) => Summary;
  replyMins: (id: string) => number | null;
  myRating: (saleId: string) => Rating | undefined; // the rating you left on this sale
  toRate: (saleId: string) => ToRate | null; // you were in this sale, haven't rated it, and the window is open
  pending: ToRate[]; // everything you can rate right now, soonest deadline first
  rate: (saleId: string, stars: number, tags: string[], text: string) => void;
  reply: (ratingId: string, text: string) => void;
  report: (ratingId: string, reason: ReportReason) => void;
  reported: (ratingId: string) => boolean;
  blocked: string[];
  isBlocked: (id: string) => boolean;
  block: (id: string) => void;
  unblock: (id: string) => void;
  updateMe: (p: Partial<Omit<MyProfile, "joinedAt">>) => Promise<string | null>; // an error to show, or null when saved
  logView: (id: string) => void;
  events: ProfileEvent[];
  reset: () => void;
};

export const ProfileCtx = createContext<ProfileStore | null>(null);
