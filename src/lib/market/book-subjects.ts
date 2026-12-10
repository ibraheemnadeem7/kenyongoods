// Books are grouped by the department code at the start of their course code ("MATH 111" -> MATH).
// Add a line here when a new department shows up; unknown codes just show the code itself.
const subjectNames: Record<string, string> = {
  AFDS: "African Diaspora Studies",
  AMES: "Asian & Middle East Studies",
  AMST: "American Studies",
  ANTH: "Anthropology",
  ARBC: "Arabic",
  ARHS: "Art History",
  ARTH: "Art History",
  ARTS: "Studio Art",
  ASL: "American Sign Language",
  BIOL: "Biology",
  CHEM: "Chemistry",
  CHNS: "Chinese",
  CLAS: "Classics",
  COMP: "Computing",
  DANC: "Dance",
  DRAM: "Drama",
  ECON: "Economics",
  ENGL: "English",
  ENVS: "Environmental Studies",
  FILM: "Film",
  FREN: "French",
  GERM: "German",
  GREK: "Greek",
  GSS: "Gender & Sexuality Studies",
  HIST: "History",
  INDS: "Interdisciplinary Studies",
  INST: "International Studies",
  IPHS: "Humane Studies (IPHS)",
  ITAL: "Italian",
  JAPN: "Japanese",
  LATN: "Latin",
  LGLS: "Law & Society",
  MATH: "Math",
  MLL: "Modern Languages",
  MUSC: "Music",
  NEUR: "Neuroscience",
  PHIL: "Philosophy",
  PHYS: "Physics",
  PSCI: "Political Science",
  PSYC: "Psychology",
  RLST: "Religious Studies",
  RUSS: "Russian",
  SOCY: "Sociology",
  SPAN: "Spanish",
  STAT: "Statistics",
};

export const subjectOf = (course: string) => course.trim().split(/\s+/)[0].toUpperCase();
export const subjectName = (code: string) => subjectNames[code] ?? code;

export type Option = { key: string; label: string; count: number };

// Subjects that have at least one book, A to Z by name.
export function subjectOptions(books: { where: string }[]): Option[] {
  const counts = new Map<string, number>();
  for (const b of books) counts.set(subjectOf(b.where), (counts.get(subjectOf(b.where)) ?? 0) + 1);
  return [...counts]
    .map(([key, count]) => ({ key, label: subjectName(key), count }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

// Classes (course codes) within one subject, in course-number order.
export function classOptions(books: { where: string }[], subject: string): Option[] {
  const counts = new Map<string, number>();
  for (const b of books) if (subjectOf(b.where) === subject) counts.set(b.where, (counts.get(b.where) ?? 0) + 1);
  return [...counts]
    .map(([key, count]) => ({ key, label: key, count }))
    .sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }));
}
