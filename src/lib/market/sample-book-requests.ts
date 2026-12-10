// SAMPLE DATA ONLY (sample mode and before migration 0005 is run): a few book requests so "Requested books" has
// something in it. Times are relative to now; `others` is how many other students said "I need this too".
export type SampleBookRequest = { id: string; title: string; course: string | null; note: string | null; hoursAgo: number; others: number };

export const sampleBookRequests: SampleBookRequest[] = [
  { id: "sr1", title: "Intermediate Microeconomics (Varian, 9th ed.)", course: "ECON 201", note: "Any edition after 8th is fine", hoursAgo: 5, others: 4 },
  { id: "sr2", title: "Organic Chemistry (Klein)", course: "CHEM 231", note: null, hoursAgo: 20, others: 2 },
  { id: "sr3", title: "The Norton Anthology of English Literature, Vol. 1", course: "ENGL 210", note: null, hoursAgo: 30, others: 1 },
  { id: "sr4", title: "Linear Algebra Done Right", course: "MATH 224", note: "4th edition please", hoursAgo: 52, others: 3 },
  { id: "sr5", title: "Calculus: Early Transcendentals (Stewart)", course: "MATH 111", note: null, hoursAgo: 75, others: 0 },
];
