import { subjectName } from "./book-subjects";
import type { Course } from "./courses-spring27";

// Finding a class in the Spring 2027 list (the "Your classes" box in Books). Pure functions, no UI.

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

// Up to `max` classes for what someone typed: a code ("econ 102", "ECON102"), a department ("economics"), or words
// from the title ("macro"). Exact code matches first, then codes that start with it, then title and department words.
export function searchCourses(all: Course[], query: string, max = 8): Course[] {
  const q = norm(query);
  if (!q) return [];
  const compact = q.replace(/ /g, "");
  const words = q.split(" ");
  const scored: { c: Course; s: number }[] = [];
  for (const c of all) {
    const code = norm(c.code).replace(/ /g, "");
    const text = `${norm(c.title)} ${norm(subjectName(c.subject))} ${norm(c.code)}`;
    let s = 0;
    if (code === compact) s = 100;
    else if (code.startsWith(compact)) s = 80;
    else if (words.every((w) => text.includes(w))) s = 40 + (norm(c.title).startsWith(words[0]) ? 10 : 0);
    if (s) scored.push({ c, s });
  }
  return scored
    .sort((a, b) => b.s - a.s || a.c.code.localeCompare(b.c.code, undefined, { numeric: true }))
    .slice(0, max)
    .map((x) => x.c);
}

// SAMPLE ONLY: how many other students want a book for a class, so the prototype has something to show. Always the
// same number for the same class (0 to 5). Replaced by a count from the database.
export function sampleOthersWanting(code: string): number {
  let h = 7;
  for (let i = 0; i < code.length; i++) h = (h * 33 + code.charCodeAt(i)) >>> 0;
  return h % 6;
}
