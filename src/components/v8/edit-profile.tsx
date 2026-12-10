"use client";

import { ArrowLeft, Camera, Lock } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { BIO_MAX, classYears, dormOptions, privateInfoIn, type MyProfile } from "@/components/profile/people";
import { useProfiles } from "@/components/profile/profile-store";
import { ME } from "@/components/seller/seller-data";

import { Avatar } from "./avatar";
import { AvatarPicker } from "./avatar-picker";
import { Toast } from "./toast";
import { ui } from "./ui";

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

const select = `${ui.input} appearance-none bg-[length:16px] bg-[right_16px_center] bg-no-repeat`;
const chevron = { backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")" };

// /profile/edit (docs/feature-inventory.md 4.11): photo, the first name you go by, class year, dorm and bio, then
// the people you've blocked.
export function EditProfile() {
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

  if (!draft) return <div aria-hidden="true" className="mx-auto mt-8 h-96 max-w-[640px] rounded-km-panel bg-km-skeleton" />;

  const set = (p: Partial<MyProfile>) => {
    setSaved(false);
    setDraft((d) => (d ? { ...d, ...p } : d));
  };
  const first = (draft.firstName ?? google.firstName ?? "").trim();
  const shownName = first ? (google.lastInitial ? `${first} ${google.lastInitial}.` : first) : "You";
  const photo = (draft.photo === "google" ? google.photo : draft.photo) ?? myAvatar; // no photo: your default avatar
  const problem = privateInfoIn(draft.bio) ?? privateInfoIn(draft.firstName ?? "");

  return (
    <div className="mx-auto max-w-[640px] pt-4 sm:pt-6">
      <Link href="/u/me" className={ui.backLink}>
        <ArrowLeft className="size-5" aria-hidden="true" />
        Your profile
      </Link>
      <h1 className={`mt-2 ${ui.h1}`}>Edit profile</h1>

      <form
        className="mt-6 divide-y divide-km-line"
        onSubmit={async (e) => {
          e.preventDefault();
          if (problem) return;
          const err = await updateMe({ firstName: draft.firstName, photo: draft.photo, classYear: draft.classYear, dorm: draft.dorm, bio: draft.bio });
          setSaveError(err ?? "");
          setSaved(!err);
        }}
      >
        <fieldset className="pb-8">
          <legend className={ui.h3}>Photo</legend>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Avatar name={shownName === "You" ? "" : shownName} photo={photo} size={88} />
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => file.current?.click()} className={ui.secondaryPill}>
                <Camera className="size-4" aria-hidden="true" />
                Upload a photo
              </button>
              {google.photo && draft.photo !== "google" ? (
                <button type="button" onClick={() => set({ photo: "google" })} className={ui.secondaryPill}>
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
          <p className={photoError ? `mt-3 ${ui.error}` : `mt-3 ${ui.meta}`}>{photoError ?? "Everyone starts with a drawn avatar. Pick another one below, or use a photo."}</p>

          <p className="mt-6 text-[16px] font-medium">Or pick an avatar</p>
          <AvatarPicker value={photo} onPick={(path) => set({ photo: path })} />
        </fieldset>

        <div className="space-y-6 py-8">
          <label className="block">
            <span className={ui.label}>First name</span>
            <input value={draft.firstName ?? ""} onChange={(e) => set({ firstName: e.target.value.slice(0, 30) || null })} placeholder={google.firstName ?? "The name you go by"} autoComplete="given-name" className={ui.input} />
            <span className={ui.hint}>
              <span>
                Shown as <span className="font-medium text-km-ink">{shownName}</span>. Your last name stays an initial.
              </span>
            </span>
          </label>

          <div className="grid gap-6 sm:grid-cols-2">
            <label className="block">
              <span className={ui.label}>Class year</span>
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
              <span className={ui.label}>Dorm</span>
              <select value={draft.dorm ?? ""} onChange={(e) => set({ dorm: e.target.value || null })} className={select} style={chevron}>
                <option value="">Rather not say</option>
                {dormOptions.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <span className={ui.hint}>The building only, for pickup. Never your room.</span>
            </label>
          </div>

          <label className="block">
            <span className={ui.label}>
              Bio <span className="font-normal text-km-text-3">(optional)</span>
            </span>
            <textarea value={draft.bio} onChange={(e) => set({ bio: e.target.value.slice(0, BIO_MAX) })} rows={3} maxLength={BIO_MAX} placeholder="Senior, econ major. Pickup after 4 most days." aria-invalid={!!problem} aria-describedby="bio-note" className={ui.textarea} />
            <span id="bio-note" className={problem ? `mt-1.5 flex justify-between gap-3 ${ui.error}` : ui.hint}>
              <span>{problem ?? "A line about you, or when you're free for pickup."}</span>
              <span className="tabular-nums text-km-text-3">
                {draft.bio.length}/{BIO_MAX}
              </span>
            </span>
          </label>

          <p className="flex gap-2 text-[14px] text-km-text-3">
            <Lock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            Never shown on your profile: your email, phone number or room number. You&rsquo;re marked as a verified Kenyon student because you signed in with your kenyon.edu account.
          </p>

          <div>
            <button type="submit" disabled={!!problem} className={ui.primaryPill}>
              Save changes
            </button>
            {saveError ? (
              <p role="alert" className={`mt-3 ${ui.error}`}>
                {saveError}
              </p>
            ) : null}
          </div>
        </div>
      </form>

      <section aria-labelledby="blocked-h" className="border-t border-km-line pt-8">
        <h2 id="blocked-h" className={ui.h3}>
          Blocked people
        </h2>
        <p className={`mt-1 ${ui.sub}`}>You don&rsquo;t see their listings, and you can&rsquo;t message each other. They aren&rsquo;t told.</p>
        {blocked.length ? (
          <ul className={`mt-3 ${ui.rows} border-b border-km-line`}>
            {blocked.map((id) => {
              const p = person(id);
              return (
                <li key={id} className="flex min-h-14 items-center gap-3 py-2">
                  <Avatar name={p.name} photo={p.photo} size={36} />
                  <Link href={`/u/${id}`} className={`flex-1 text-[16px] ${ui.textLink}`}>
                    {p.name}
                  </Link>
                  <button type="button" onClick={() => unblock(id)} className={ui.secondaryPill}>
                    Unblock<span className="sr-only"> {p.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-3 text-[16px] text-km-text-3">Nobody. You can block someone from their profile.</p>
        )}
      </section>

      {saved ? (
        <Toast
          text="Saved."
          onClose={() => setSaved(false)}
        />
      ) : null}
      {saved ? (
        <p className="sr-only" role="status">
          Saved. <Link href={`/u/${ME}`}>View your profile</Link>
        </p>
      ) : null}
    </div>
  );
}
