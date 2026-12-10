"use client";

import { ArrowLeft, Camera, Check, Lock } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { ME } from "../seller/seller-data";
import { Avatar } from "./avatar";
import { BIO_MAX, classYears, dormOptions, privateInfoIn, type MyProfile } from "./people";
import { useProfiles } from "./profile-store";

// Crop to a centered square and shrink to 256px JPEG, so a profile photo stays small in storage.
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

const field = "mt-1.5 block h-12 w-full rounded-xl bg-white px-3.5 text-[15px] text-ink ring-1 ring-black/15 outline-none focus:ring-2 focus:ring-plum";
const label = "text-[15px] font-semibold text-ink";

// /profile/edit: photo, the first name you go by, class year, dorm and bio, plus the people you've blocked.
export function EditProfile() {
  const { ready, me, google, person, updateMe, blocked, unblock } = useProfiles();
  const [draft, setDraft] = useState<MyProfile | null>(null);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [photoError, setPhotoError] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- start the form from the saved profile once it has loaded
    if (ready && !draft) setDraft(me);
  }, [ready, draft, me]);

  if (!draft) return <div className="mx-auto mt-8 h-[640px] max-w-[640px] animate-pulse rounded-2xl bg-[#f7f6f4]" aria-hidden="true" />;

  const set = (p: Partial<MyProfile>) => {
    setSaved(false);
    setDraft((d) => (d ? { ...d, ...p } : d));
  };
  const first = (draft.firstName ?? google.firstName ?? "").trim();
  const shownName = first ? (google.lastInitial ? `${first} ${google.lastInitial}.` : first) : "You";
  const photo = draft.photo === "google" ? google.photo : draft.photo;
  const problem = privateInfoIn(draft.bio) ?? privateInfoIn(draft.firstName ?? "");

  return (
    <div className="mx-auto max-w-[640px] pt-6 sm:pt-8">
      <Link href="/u/me" className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#3f3a4b] outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-plum">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Your profile
      </Link>
      <h1 className="mt-4 text-[28px] font-semibold tracking-[-0.03em] text-ink sm:text-[32px]">Edit profile</h1>

      <form
        className="mt-6 space-y-6 rounded-2xl bg-white p-5 ring-1 ring-black/[0.09] sm:p-6"
        onSubmit={async (e) => {
          e.preventDefault();
          if (problem) return;
          const err = await updateMe({ firstName: draft.firstName, photo: draft.photo, classYear: draft.classYear, dorm: draft.dorm, bio: draft.bio });
          setSaveError(err ?? "");
          setSaved(!err);
        }}
      >
        <fieldset>
          <legend className={label}>Photo</legend>
          <div className="mt-2 flex flex-wrap items-center gap-4">
            <Avatar name={shownName} photo={photo} size={72} />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => file.current?.click()}
                className="flex h-10 items-center gap-1.5 rounded-full px-4 text-[14px] font-medium text-ink ring-1 ring-black/15 outline-none hover:ring-ink focus-visible:ring-2 focus-visible:ring-plum"
              >
                <Camera className="size-4" aria-hidden="true" />
                Upload a photo
              </button>
              {google.photo && draft.photo !== "google" ? (
                <button type="button" onClick={() => set({ photo: "google" })} className="flex h-10 items-center rounded-full px-4 text-[14px] font-medium text-ink ring-1 ring-black/15 outline-none hover:ring-ink focus-visible:ring-2 focus-visible:ring-plum">
                  Use my Google photo
                </button>
              ) : null}
              {photo ? (
                <button type="button" onClick={() => set({ photo: null })} className="flex h-10 items-center rounded-full px-3 text-[14px] text-[#3f3a4b] outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-plum">
                  Use my initial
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
          <p className={`mt-2 text-[13px] ${photoError ? "text-[#9f1c1c]" : "text-[#5c566b]"}`}>
            {photoError ?? (google.photo ? "Starts as the photo on your Google account." : "Without a photo, people see your first initial.")}
          </p>
        </fieldset>

        <label className="block">
          <span className={label}>First name</span>
          <input
            value={draft.firstName ?? ""}
            onChange={(e) => set({ firstName: e.target.value.slice(0, 30) || null })}
            placeholder={google.firstName ?? "The name you go by"}
            autoComplete="given-name"
            className={field}
          />
          <span className="mt-1.5 block text-[13px] text-[#5c566b]">
            Shown as <span className="font-semibold text-ink">{shownName}</span>. Your last name stays an initial.
          </span>
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={label}>Class year</span>
            <select value={draft.classYear ?? ""} onChange={(e) => set({ classYear: e.target.value ? Number(e.target.value) : null })} className={field}>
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
            <select value={draft.dorm ?? ""} onChange={(e) => set({ dorm: e.target.value || null })} className={field}>
              <option value="">Rather not say</option>
              {dormOptions.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <span className="mt-1.5 block text-[13px] text-[#5c566b]">The building only, for pickup. Never your room.</span>
          </label>
        </div>

        <label className="block">
          <span className={label}>
            Bio <span className="font-normal text-[#5c566b]">(optional)</span>
          </span>
          <textarea
            value={draft.bio}
            onChange={(e) => set({ bio: e.target.value.slice(0, BIO_MAX) })}
            rows={3}
            maxLength={BIO_MAX}
            placeholder="Senior, econ major. Pickup after 4 most days."
            aria-invalid={!!problem}
            aria-describedby="bio-note"
            className="mt-1.5 block w-full resize-none rounded-xl bg-white px-3.5 py-2.5 text-[15px] leading-snug text-ink ring-1 ring-black/15 outline-none placeholder:text-[#8a8494] focus:ring-2 focus:ring-plum"
          />
          <span id="bio-note" className={`mt-1 flex justify-between gap-3 text-[12px] ${problem ? "text-[#9f1c1c]" : "text-[#5c566b]"}`}>
            <span>{problem ?? "A line about you, or when you're free for pickup."}</span>
            <span className="tabular-nums">
              {draft.bio.length}/{BIO_MAX}
            </span>
          </span>
        </label>

        <p className="flex gap-2 rounded-xl bg-[#f7f6f4] px-3.5 py-3 text-[13px] leading-snug text-[#3f3a4b]">
          <Lock className="mt-px size-4 shrink-0" aria-hidden="true" />
          Never shown on your profile: your email, phone number or room number. You&rsquo;re marked as a verified Kenyon student because you signed in with
          your kenyon.edu account.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={!!problem}
            className="flex h-12 items-center justify-center rounded-full bg-plum px-7 text-[16px] font-semibold text-white outline-none transition-colors hover:bg-plum-hover focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#c9b8f0]"
          >
            Save changes
          </button>
          {saved ? (
            <p role="status" className="flex items-center gap-1.5 text-[15px] text-[#14653a]">
              <Check className="size-4" strokeWidth={2.5} aria-hidden="true" />
              Saved.{" "}
              <Link href={`/u/${ME}`} className="font-semibold text-plum underline-offset-4 hover:underline">
                View your profile
              </Link>
            </p>
          ) : null}
          {saveError ? (
            <p role="alert" className="text-[15px] text-[#9f1c1c]">
              {saveError}
            </p>
          ) : null}
        </div>
      </form>

      <section aria-labelledby="blocked-h" className="mt-6 rounded-2xl bg-white p-5 ring-1 ring-black/[0.09] sm:p-6">
        <h2 id="blocked-h" className="text-[17px] font-semibold text-ink">
          Blocked people
        </h2>
        <p className="mt-0.5 text-[14px] text-[#5c566b]">You don&rsquo;t see their listings, and you can&rsquo;t message each other. They aren&rsquo;t told.</p>
        {blocked.length ? (
          <ul className="mt-3 divide-y divide-black/[0.06]">
            {blocked.map((id) => {
              const p = person(id);
              return (
                <li key={id} className="flex items-center gap-3 py-2.5">
                  <Avatar name={p.name} photo={p.photo} size={36} />
                  <Link href={`/u/${id}`} className="min-w-0 flex-1 truncate text-[15px] font-medium text-ink underline-offset-4 hover:underline">
                    {p.name}
                  </Link>
                  <button type="button" onClick={() => unblock(id)} className="flex h-10 items-center rounded-full px-4 text-[14px] font-medium text-ink ring-1 ring-black/15 outline-none hover:ring-ink focus-visible:ring-2 focus-visible:ring-plum">
                    Unblock<span className="sr-only"> {p.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-3 text-[14px] text-[#3f3a4b]">Nobody. You can block someone from their profile.</p>
        )}
      </section>
    </div>
  );
}
