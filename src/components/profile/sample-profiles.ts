import type { Category } from "@/lib/market/listings";
import { DAY, HOUR, ME } from "../seller/seller-data";
import { idOfName, type MyProfile, type PastSale, type Person, type ProfileEvent, type Rating, type Report } from "./people";

// SAMPLE DATA ONLY. The starting state of the profile store: everyone who appears in the sample market (sellers,
// buyers and bidders), a few older trades between them with the ratings both sides left, and your own profile.
// Replaced by the profiles, ratings, review_reports and blocks tables (docs/decisions.md, 2026-10-19).

export type ProfileData = {
  version: 1;
  me: MyProfile;
  people: Record<string, Person>;
  pastSales: PastSale[];
  ratings: Rating[];
  reports: Report[];
  blocked: string[]; // person ids you blocked
  events: ProfileEvent[];
};

// name, joined (days ago), class year, dorm, bio, reply time (minutes)
const who: [string, number, number | null, string | null, string, number | null][] = [
  ["Maya R.", 48, 2027, "Caples", "Senior, econ major. Selling what won't fit in my car.", 45],
  ["Ethan C.", 40, 2028, "Leonard", "Usually around Peirce after 4.", 150],
  ["Nora L.", 46, 2027, "Old Kenyon", "Math books, mostly. Happy to answer questions about any of them.", 30],
  ["Ben A.", 33, 2029, "Hanna", "", 300],
  ["Grace H.", 51, 2027, "Watson", "Moving abroad after graduation, so everything goes.", 90],
  ["Leo M.", 29, 2028, "Bexley", "", 720],
  ["Ava D.", 37, 2028, "Caples", "Clothes and dorm stuff. Pickup at Caples lobby.", 60],
  ["Owen F.", 44, 2027, "Leonard", "Keyboards and other desk things.", 120],
  ["Zoe K.", 21, 2030, "Mather", "First year, clearing out early.", 200],
  ["Isaac W.", 35, 2029, "Hanna", "", 480],
  ["Jordan P.", 30, 2029, "Gund", "", 60],
  ["Sam K.", 42, 2028, "Watson", "", 180],
  ["Riley T.", 25, 2030, "Norton", "", 90],
  ["Chris L.", 38, 2028, "Old Kenyon", "", 240],
  ["Taylor B.", 19, 2030, "McBride", "", 30],
  ["Alex M.", 34, 2029, "Lewis", "", 120],
  ["Priya S.", 47, 2027, "Bexley", "Always looking for furniture for my senior apartment.", 60],
  ["Dana W.", 27, 2029, "Leonard", "", 360],
  ["Marcus T.", 39, 2028, "Hanna", "", 600],
  ["Jules P.", 23, 2030, "Gund", "", 90],
  ["Hana Y.", 31, 2029, "Caples", "", 150],
];

// seller, buyer, item, category, photo, price, days ago,
// buyer's rating of the seller [stars, tags, text], seller's rating of the buyer [stars, tags, text] or null
type Row = [string, string, string, Category, string, number, number, [number, string[], string] | null, [number, string[], string] | null];
const trades: Row[] = [
  ["Maya R.", "Sam K.", "Microwave", "kitchen", "photo-1585659722983-3a675dabf23d", 25, 9, [5, ["On time", "As described"], "Clean and worked right away."], [5, ["Paid as agreed"], ""]],
  ["Maya R.", "Priya S.", "Bookshelf, white", "furniture", "photo-1602722053020-af31042989d5", 15, 21, [5, ["Easy pickup", "Friendly"], "She helped me carry it down the stairs."], [5, ["On time"], ""]],
  ["Maya R.", "Dana W.", "Pots and pans, 3 pieces", "kitchen", "photo-1584990347193-6bebebfeaeee", 0, 12, [4, ["Friendly"], ""], [4, [], ""]],
  ["Ethan C.", "Riley T.", "Over-ear headphones", "electronics", "photo-1618366712010-f4ae9c647dcb", 40, 6, [4, ["As described"], "Good sound, ear pads a bit worn."], [5, ["On time"], ""]],
  ["Ethan C.", "Hana Y.", "Gray hoodie, S", "clothing", "photo-1556821840-3a63f95609a7", 0, 15, [5, ["Easy pickup"], ""], null],
  ["Nora L.", "Alex M.", "Linear Algebra", "books", "photo-1599488059863-ac95a7f49193", 18, 10, [5, ["As described", "On time"], "Barely any notes, as promised."], [5, ["Paid as agreed"], ""]],
  ["Nora L.", "Marcus T.", "Hiking boots, size 9", "clothing", "photo-1575987116913-e96e7d490b8a", 30, 25, [3, [], "Showed up 20 minutes late."], [4, ["Paid as agreed"], ""]],
  ["Ben A.", "Jules P.", "Dumbbells, 2 x 15 lb", "sports", "photo-1638536532686-d610adfc8e5c", 20, 8, [5, ["On time", "Friendly"], ""], [5, ["On time"], ""]],
  ["Grace H.", "Taylor B.", "Nightstand, blue", "furniture", "photo-1593194632872-3d19dab6e278", 0, 4, [5, ["Friendly", "Easy pickup"], "Free and in great shape. Thank you!"], [5, ["On time"], ""]],
  ["Grace H.", "Sam K.", "Psychology, 6th ed.", "books", "photo-1650735310293-307be67b3236", 12, 30, [4, ["On time"], ""], [3, [], "Cancelled once before showing up."]],
  ["Leo M.", "Chris L.", "Printer (ink included)", "electronics", "photo-1708793699492-5fa208f52dcb", 25, 13, [2, [], "Needed a new cartridge right away, which the listing didn't say."], [4, ["Paid as agreed"], ""]],
  ["Ava D.", "Priya S.", "Puffer jacket, white, M", "clothing", "photo-1706765779494-2705542ebe74", 35, 7, [5, ["As described", "Friendly"], "Looks brand new."], [5, ["Paid as agreed", "On time"], ""]],
  ["Ava D.", "Jordan P.", "Tennis racket", "sports", "photo-1622163642998-1ea32b0bbc67", 15, 19, [5, ["Easy pickup"], ""], [5, ["Friendly"], ""]],
  ["Owen F.", "Riley T.", "Skateboard", "sports", "photo-1547447134-cd3f5c716030", 22, 11, [4, ["Friendly"], ""], [4, [], ""]],
  ["Zoe K.", "Alex M.", "Backpack, black", "clothing", "photo-1553062407-98eeb64c6a62", 0, 3, [5, ["Easy pickup"], ""], null],
  ["Isaac W.", "Dana W.", "Microeconomics study guide", "books", "photo-1650735310293-307be67b3236", 6, 16, [5, ["As described"], ""], [5, ["On time"], ""]],
  // Your own older trades: you bought the kettle from Maya (not rated yet) and sold Jordan the yoga mat (the 14 days
  // to rate it have passed).
  ["Maya R.", ME, "Stovetop kettle", "kitchen", "photo-1594213114663-d94db9b17125", 8, 5, null, [5, ["On time", "Paid as agreed"], "Quick Venmo and easy pickup."]],
  [ME, "Jordan P.", "Yoga mat + 2 blocks", "sports", "photo-1646239646963-b0b9be56d6b5", 12, 18, [4, ["Friendly"], "Nice to deal with. The mat was a bit dusty."], null],
];

export function seedProfiles(now: number): ProfileData {
  const people: Record<string, Person> = {};
  for (const [name, joined, classYear, dorm, bio, replyMins] of who) {
    const id = idOfName(name);
    people[id] = { id, name, photo: null, classYear, dorm, bio, joinedAt: now - joined * DAY, replyMins };
  }

  const pastSales: PastSale[] = [];
  const ratings: Rating[] = [];
  trades.forEach(([seller, buyer, title, category, photo, price, daysAgo, ofSeller, ofBuyer], i) => {
    const sellerId = idOfName(seller);
    const buyerId = idOfName(buyer);
    const at = now - daysAgo * DAY;
    const id = `past-${i}`;
    pastSales.push({ id, listingId: null, title, category, photo: `unsplash:${photo}`, price, sellerId, buyerId, at });
    if (ofSeller) ratings.push({ id: `r-${i}-s`, saleId: id, item: title, from: buyerId, to: sellerId, toRole: "seller", stars: ofSeller[0], tags: ofSeller[1], text: ofSeller[2], at: at + (4 + i) * HOUR });
    if (ofBuyer) ratings.push({ id: `r-${i}-b`, saleId: id, item: title, from: sellerId, to: buyerId, toRole: "buyer", stars: ofBuyer[0], tags: ofBuyer[1], text: ofBuyer[2], at: at + (6 + i) * HOUR });
  });

  // The Bluetooth speaker you sold Chris three days ago (a listing in the market store): Chris already rated you.
  ratings.push({ id: "r-my5-s", saleId: "my5", item: "Bluetooth speaker", from: idOfName("Chris L."), to: ME, toRole: "seller", stars: 5, tags: ["Easy pickup", "As described"], text: "Smooth pickup in the Mather lobby.", at: now - 2 * DAY });

  return {
    version: 1,
    me: { firstName: null, photo: "google", classYear: null, dorm: null, bio: "", joinedAt: now - 52 * DAY },
    people,
    pastSales,
    ratings,
    reports: [],
    blocked: [],
    events: [],
  };
}
