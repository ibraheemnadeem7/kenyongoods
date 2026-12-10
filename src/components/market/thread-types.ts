// Message threads, one per listing per buyer (docs/mvp.md: threads/messages). Stored from the signed-in
// person's side: "me" wrote it, or "them" (the other person on the listing) did.
// SAMPLE DATA ONLY: kept in the browser by the market store until the threads and messages tables exist.

// auto: written by the database, not a person (the "this item has been sold" note, 0007_line.sql).
export type Message = { id: string; from: "me" | "them"; body: string; at: number; auto?: boolean };

export type Thread = {
  id: string;
  listingId: string;
  role: "buying" | "selling"; // buying: you messaged a seller. selling: a buyer messaged you.
  otherId: string; // the other person's id (the seller when buying)
  otherName: string; // first name and last initial only (masked identities, docs/mvp.md week 8)
  messages: Message[]; // oldest first
  readAt: number; // you've read everything up to here
  // Place in line (2026-12-09): #1 messaged first about this listing. Only for people who have sent a message;
  // lineSize (how many are in line) is shown to sellers only. Shown only while the item is still for sale (lineOpen).
  place?: number;
  lineSize?: number;
};

export const unreadIn = (t: Thread) => t.messages.filter((m) => m.from === "them" && m.at > t.readAt).length;
export const lastAt = (t: Thread) => t.messages[t.messages.length - 1]?.at ?? 0;
