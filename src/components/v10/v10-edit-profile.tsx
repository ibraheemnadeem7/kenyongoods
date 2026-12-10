"use client";

import { ArrowLeft, Camera, Lock } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { BIO_MAX, classYears, dormOptions, privateInfoIn, type MyProfile } from "@/components/profile/people";
import { useProfiles } from "@/components/profile/profile-store";

import { useV10Base } from "./use-v10-base";
import { V10Avatar } from "./v10-avatar";
import { V10AvatarPicker } from "./v10-avatar-picker";
import { V10Toast } from "./v10-toast";
import { v } from "./v10-ui";

// Crop to a centered square and shrink to a 256px JPEG, so a profile photo stays small in storage.
async function squarePhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, fail) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = fail;
      i.src = url;
    });
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    c.getContext("2d")!.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, 256, 256);
    return c.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

const select = `${v.input} mt-2 appearance-none bg-[length:16px] bg-[right_10px_center] bg-no-repeat pr-9`;
const chevron = { backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2371717a' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")" };
const label = "block text-sm font-medium text-zinc-900";
const hint = "mt-1.5 flex justify-between gap-3 text-[13px] text-zinc-500";
const error = "text-[13px] font-medium text-red-600";

// /v2/profile/edit and /v3/profile/edit in the v10 look (same fields and rules as v8/edit-profile.tsx): photo or a
// drawn avatar, the first name you go by, class year, dorm and bio in one card, then the people you've blocked in
// another.
export function V10EditProfile() {
  const base = useV10Base();
  const { ready, me, google, person, myAvatar, updateMe, blocked, unblock } = useProfiles();
  const [draft, setDraft] = useState<MyProfile | null>(null);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [photoError, setPhotoError] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- start the form from the saved profile once it has loaded
    if (ready && !draft) setDraft(me);
  }, [ready, draft, me]);

  if (!draft) return <div aria-hidden="true" className="mx-auto h-96 max-w-[640px] animate-pulse rounded-xl bg-zinc-100" />;

  const set = (p: Partial<MyProfile>) => {
    setSaved(false);
    setDraft((d) => (d ? { ...d, ...p } : d));
  };
  const first = (draft.firstName ?? google.firstName ?? "").trim();
  const shownName = first ? (google.lastInitial ? `${first} ${google.lastInitial}.` : first) : "You";
  const photo = (draft.photo === "google" ? google.photo : draft.photo) ?? myAvatar; // no photo: your default avatar
  const problem = privateInfoIn(draft.bio) ?? privateInfoIn(draft.firstName ?? "");

  return (
    <div className="mx-auto max-w-[640px]">
      <Link href={`${base}/u/me`} className={`${v.btn} ${v.ghost} -ml-2 h-8 px-2 text-zinc-600`}>
        <ArrowLeft aria-hidden="true" />
        Your profile
      </Link>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900">Edit profile</h1>
      <p className="mt-1 text-sm text-zinc-500">What other students see when they look at your listings.</p>

      <form
        className={`${v.card} mt-6`}
        onSubmit={async (e) => {
          e.preventDefault();
          if (problem) return;
          const err = await updateMe({ firstName: draft.firstName, photo: draft.photo, classYear: draft.classYear, dorm: draft.dorm, bio: draft.bio });
          setSaveError(err ?? "");
          setSaved(!err);
        }}
      >
        <fieldset className="border-b border-zinc-200 p-5 sm:p-6">
          <legend className="sr-only">Photo</legend>
          <p className="text-base font-semibold text-zinc-900">Photo</p>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <V10Avatar name={shownName === "You" ? "" : shownName} photo={photo} size={72} />
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => file.current?.click()} className={`${v.btn} ${v.outline} ${v.md}`}>
                <Camera aria-hidden="true" />
                Upload a photo
              </button>
              {google.photo && draft.photo !== "google" ? (
                <button type="button" onClick={() => set({ photo: "google" })} className={`${v.btn} ${v.ghost} ${v.md}`}>
                  Use my Google photo
                </button>
              ) : null}
            </div>
            <input
              ref={file}
              type="file"
              accept="image/*"
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                setPhotoError(null);
                try {
                  set({ photo: await squarePhoto(f) });
                } catch {
                  setPhotoError("That photo couldn't be opened. Try a JPEG or PNG.");
                }
              }}
            />
          </div>
          <p className={photoError ? `mt-3 ${error}` : "mt-3 text-[13px] text-zinc-500"}>{photoError ?? "Everyone starts with a drawn avatar. Pick another one below, or use a photo."}</p>

          <p className="mt-5 text-sm font-medium text-zinc-900">Or pick an avatar</p>
          <V10AvatarPicker value={photo} onPick={(path) => set({ photo: path })} />
        </fieldset>

        <div className="space-y-5 p-5 sm:p-6">
          <label className="block">
            <span className={label}>First name</span>
            <input value={draft.firstName ?? ""} onChange={(e) => set({ firstName: e.target.value.slice(0, 30) || null })} placeholder={google.firstName ?? "The name you go by"} autoComplete="given-name" className={`${v.input} mt-2`} />
            <span className={hint}>
              <span>
                Shown as <span className="font-medium text-zinc-900">{shownName}</span>. Your last name stays an initial.
              </span>
            </span>
          </label>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className={label}>Class year</span>
              <select value={draft.classYear ?? ""} onChange={(e) => set({ classYear: e.target.value ? Number(e.target.value) : null })} className={select} style={chevron}>
                <option value="">Rather not say</option>
                {classYears.map((y) => (
                  <option key={y} value={y}>
                    Class of {y}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className={label}>Dorm</span>
              <select value={draft.dorm ?? ""} onChange={(e) => set({ dorm: e.target.value || null })} className={select} style={chevron}>
                <option value="">Rather not say</option>
                {dormOptions.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <span className={hint}>The building only, for pickup. Never your room.</span>
            </label>
          </div>

          <label className="block">
            <span className={label}>
              Bio <span className="font-normal text-zinc-500">(optional)</span>
            </span>
            <textarea
              value={draft.bio}
              onChange={(e) => set({ bio: e.target.value.slice(0, BIO_MAX) })}
              rows={3}
              maxLength={BIO_MAX}
              placeholder="Senior, econ major. Pickup after 4 most days."
              aria-invalid={!!problem}
              aria-describedby="v10-bio-note"
              className={`${v.input} mt-2 h-auto min-h-20 resize-y py-2 ${problem ? "border-red-400" : ""}`}
            />
            <span id="v10-bio-note" className={problem ? `mt-1.5 flex justify-between gap-3 ${error}` : hint}>
              <span>{problem ?? "A line about you, or when you're free for pickup."}</span>
              <span className="tabular-nums text-zinc-500">
                {draft.bio.length}/{BIO_MAX}
              </span>
            </span>
          </label>

          <p className="flex gap-2 rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-[13px] text-zinc-600">
            <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            Never shown on your profile: your email, phone number or room number. You&rsquo;re marked as a verified Kenyon student because you signed in with your kenyon.edu account.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-zinc-200 bg-zinc-50/60 px-5 py-3 sm:px-6">
          {saveError ? (
            <p role="alert" className={`mr-auto ${error}`}>
              {saveError}
            </p>
          ) : null}
          <button type="submit" disabled={!!problem} className={`${v.btn} ${v.primary} ${v.md}`}>
            Save changes
          </button>
        </div>
      </form>

      <section aria-labelledby="v10-blocked-h" className={`${v.card} mt-6 p-5 sm:p-6`}>
        <h2 id="v10-blocked-h" className="text-base font-semibold text-zinc-900">
          Blocked people
        </h2>
        <p className="mt-1 text-sm text-zinc-500">You don&rsquo;t see their listings, and you can&rsquo;t message each other. They aren&rsquo;t told.</p>
        {blocked.length ? (
          <ul className="mt-4 divide-y divide-zinc-200 rounded-lg border border-zinc-200">
            {blocked.map((id) => {
              const p = person(id);
              return (
                <li key={id} className="flex items-center gap-3 px-3.5 py-2.5">
                  <V10Avatar name={p.name} photo={p.photo} size={32} />
                  <Link href={`${base}/u/${id}`} className={`flex-1 rounded-sm text-sm font-medium text-zinc-900 hover:underline ${v.focus}`}>
                    {p.name}
                  </Link>
                  <button type="button" onClick={() => unblock(id)} className={`${v.btn} ${v.outline} ${v.sm}`}>
                    Unblock<span className="sr-only"> {p.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-4 rounded-lg border border-dashed border-zinc-200 p-4 text-center text-sm text-zinc-500">Nobody. You can block someone from their profile.</p>
        )}
      </section>

      {saved ? <V10Toast text="Saved." onClose={() => setSaved(false)} /> : null}
      {saved ? (
        <p className="sr-only" role="status">
          Saved. <Link href={`${base}/u/me`}>View your profile</Link>
        </p>
      ) : null}
    </div>
  );
}
