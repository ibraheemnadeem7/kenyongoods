// Kenyon choices for the sign-up form and Edit profile (2026-12-08). Checked against kenyon.edu that day:
// - Dorms: Residential Life's first-year halls (Gund, Lewis, Mather, McBride, Norton) and its upperclass residences
//   page (kenyon.edu/offices-and-services/office-of-residential-life/housing-options/upperclass-residences).
//   Short names, the way students say them, so they match the names already used for pickup spots.
// - Majors, minors, concentrations: kenyon.edu/academics/departments-and-majors (each program's major / minor /
//   concentration tags). Mathematics and Statistics is split into its two majors.
// Update these lists when Kenyon adds or renames a program or a building.

export const KENYON_DOMAIN = "kenyon.edu";

// One @kenyon.edu address (no subdomains). Typing just "jdoe2" is completed to jdoe2@kenyon.edu by tidyEmail.
export const isKenyonEmail = (email: string) => /^[a-z0-9._%+-]+@kenyon\.edu$/i.test(email.trim());
export const tidyEmail = (raw: string) => {
  const v = raw.trim().toLowerCase();
  return v && !v.includes("@") ? `${v}@${KENYON_DOMAIN}` : v;
};

export const dorms = [
  "Acland Apartments",
  "Bexley",
  "Bushnell",
  "Caples",
  "Crozier Center",
  "Gund",
  "Hanna",
  "Leonard",
  "Lewis",
  "Manning",
  "Market Apartments",
  "Mather",
  "McBride",
  "Morgan Apartments",
  "New Apartments",
  "North Campus Apartments",
  "Norton",
  "Old Kenyon",
  "Snowden",
  "Taft Cottages",
  "Thomas",
  "Unity House",
  "Village Apartments",
  "Watson",
  "Winkler",
  "Off campus",
];

export const majors = [
  "Undeclared",
  "American Studies",
  "Anthropology",
  "Arabic",
  "Art History",
  "Asian and Middle East Studies",
  "Biochemistry",
  "Biology",
  "Chemistry",
  "Chinese",
  "Classical Civilization",
  "Classics",
  "Dance",
  "Drama",
  "Economics",
  "English",
  "Environmental Studies",
  "Film",
  "French",
  "Gender and Sexuality Studies",
  "German",
  "Greek",
  "History",
  "International Studies",
  "Italian",
  "Japanese",
  "Latin",
  "Mathematics",
  "Modern Languages and Literatures",
  "Molecular Biology",
  "Music",
  "Neuroscience",
  "Philosophy",
  "Physics",
  "Political Science",
  "Psychology",
  "Religious Studies",
  "Russian",
  "Sociology",
  "Spanish",
  "Statistics",
  "Studio Art",
  "Self-designed (synoptic)",
];

export const minors = [
  "Anthropology",
  "Arabic",
  "Art History",
  "Astronomy",
  "Biology",
  "Chemistry",
  "Chinese",
  "Classics",
  "Dance",
  "English",
  "French",
  "German",
  "Greek",
  "History",
  "Italian",
  "Japanese",
  "Latin",
  "Mathematics",
  "Music",
  "Philosophy",
  "Physics",
  "Religious Studies",
  "Russian",
  "Spanish",
  "Statistics",
  "Studio Art",
];

export const concentrations = [
  "African Diaspora Studies",
  "American Studies",
  "Asian and Middle East Studies",
  "Computing",
  "Environmental Studies",
  "Gender and Sexuality Studies",
  "Integrated Program in Humane Studies",
  "Islamic Civilizations and Cultures",
  "Latine Studies",
  "Law and Society",
  "Neuroscience",
  "Public Policy",
];

// How many of each one person can pick (the database allows up to 4 of each).
export const MAX_MAJORS = 3;
export const MAX_MINORS = 3;
export const MAX_CONCENTRATIONS = 3;

// The four class years on campus right now. From August on, this year's seniors graduate next spring.
export function classYearsNow(now = new Date()): number[] {
  const seniors = now.getMonth() >= 7 ? now.getFullYear() + 1 : now.getFullYear();
  return [seniors, seniors + 1, seniors + 2, seniors + 3];
}
