// Sample listings for the v3 prototype. Real data will come from Supabase.
// Photos: free-to-use photos from unsplash.com (Unsplash License). `photo` is the
// image id on images.unsplash.com; `credit` is the photographer.
export type Category = "books" | "electronics" | "furniture" | "kitchen" | "clothing" | "sports";

export type Listing = {
  id: string;
  title: string;
  category: Category;
  price: number; // 0 means free
  was?: number; // starting price, if it has dropped
  nextDrop?: number; // tomorrow's price, if it will drop again
  where: string; // dorm, or course code for books
  age: string;
  condition?: string; // seller's words, e.g. "Good · some highlighting". Matches listings.condition (nullable) in docs/mvp.md.
  photo: string;
  credit: string;
};

export const listings: Listing[] = [
  // Books
  { id: "b1", title: "Calculus, 8th edition", category: "books", price: 22, was: 30, where: "MATH 111", age: "1d", condition: "Good · some highlighting", photo: "photo-1725869973689-425c74f79a48", credit: "Julia Taubitz" },
  { id: "b2", title: "Intro Microeconomics, 9th ed.", category: "books", price: 25, where: "ECON 101", age: "4d", condition: "Like new", photo: "photo-1550399105-c4db5fb85c18", credit: "Ed Robertson" },
  { id: "b3", title: "General Chemistry + lab manual", category: "books", price: 30, was: 36, where: "CHEM 121", age: "2d", condition: "Good · lab manual unused", photo: "photo-1517770413964-df8ca61194a6", credit: "Jonas Jacobsson" },
  { id: "b4", title: "Psychology, 6th ed.", category: "books", price: 15, where: "PSYC 100", age: "5d", condition: "Fair · cover worn", photo: "photo-1650735310293-307be67b3236", credit: "dlxmedia.hu" },
  { id: "b5", title: "Linear Algebra", category: "books", price: 18, was: 24, where: "MATH 224", age: "3d", condition: "Like new", photo: "photo-1599488059863-ac95a7f49193", credit: "Vrînceanu Iulia" },
  // More sample books so the subject and class filters have something to show. Photos reused from above.
  { id: "b6", title: "Calculus, 7th edition", category: "books", price: 14, was: 20, nextDrop: 12, where: "MATH 111", age: "9h", condition: "Good · notes in margins", photo: "photo-1599488059863-ac95a7f49193", credit: "Vrînceanu Iulia" },
  { id: "b7", title: "Calculus II problem book", category: "books", price: 10, where: "MATH 112", age: "2d", condition: "Like new", photo: "photo-1725869973689-425c74f79a48", credit: "Julia Taubitz" },
  { id: "b8", title: "Intro Macroeconomics, 8th ed.", category: "books", price: 20, was: 26, where: "ECON 102", age: "1d", condition: "Good", photo: "photo-1550399105-c4db5fb85c18", credit: "Ed Robertson" },
  { id: "b9", title: "Microeconomics study guide", category: "books", price: 8, where: "ECON 101", age: "6h", photo: "photo-1650735310293-307be67b3236", credit: "dlxmedia.hu" },
  { id: "b10", title: "Organic Chemistry, 2nd ed.", category: "books", price: 40, was: 50, nextDrop: 36, where: "CHEM 231", age: "3d", condition: "Very good", photo: "photo-1517770413964-df8ca61194a6", credit: "Jonas Jacobsson" },
  { id: "b11", title: "Chemistry lab notebook", category: "books", price: 6, where: "CHEM 122", age: "4h", condition: "New", photo: "photo-1650735310293-307be67b3236", credit: "dlxmedia.hu" },
  { id: "b12", title: "Intro Biology, 5th ed.", category: "books", price: 28, was: 34, where: "BIOL 115", age: "2d", condition: "Good · some highlighting", photo: "photo-1517770413964-df8ca61194a6", credit: "Jonas Jacobsson" },
  { id: "b13", title: "Cell and Molecular Biology", category: "books", price: 24, where: "BIOL 116", age: "5d", condition: "Very good", photo: "photo-1550399105-c4db5fb85c18", credit: "Ed Robertson" },
  { id: "b14", title: "Research Methods in Psychology", category: "books", price: 17, where: "PSYC 110", age: "1d", condition: "Fair", photo: "photo-1599488059863-ac95a7f49193", credit: "Vrînceanu Iulia" },
  { id: "b15", title: "Norton Anthology, Vol. 1", category: "books", price: 12, was: 15, where: "ENGL 103", age: "3d", condition: "Good · spine creased", photo: "photo-1725869973689-425c74f79a48", credit: "Julia Taubitz" },
  // Spring 2027 sample books (2026-11-09) for the subject > class > books browser. Photos reused from above.
  { id: "b16", title: "Calculus II textbook", category: "books", price: 24, was: 30, where: "MATH 112", age: "3h", condition: "Like new", photo: "photo-1725869973689-425c74f79a48", credit: "Julia Taubitz" },
  { id: "b17", title: "Multivariable Calculus, 4th ed.", category: "books", price: 28, where: "MATH 213", age: "8h", condition: "Good", photo: "photo-1550399105-c4db5fb85c18", credit: "Ed Robertson" },
  { id: "b18", title: "Linear Algebra Done Simply", category: "books", price: 16, where: "MATH 224", age: "1d", condition: "Good · some highlighting", photo: "photo-1517770413964-df8ca61194a6", credit: "Jonas Jacobsson" },
  { id: "b19", title: "Intro to Combinatorics", category: "books", price: 19, was: 25, where: "MATH 227", age: "2d", condition: "Fair · cover worn", photo: "photo-1650735310293-307be67b3236", credit: "dlxmedia.hu" },
  { id: "b20", title: "Statistics: Data Analysis in R", category: "books", price: 22, where: "STAT 206", age: "3d", condition: "Like new · never opened", photo: "photo-1599488059863-ac95a7f49193", credit: "Vrînceanu Iulia" },
  { id: "b21", title: "Nonparametric Statistics notes + book", category: "books", price: 15, where: "STAT 216", age: "5d", condition: "Good · notes in pencil", photo: "photo-1725869973689-425c74f79a48", credit: "Julia Taubitz" },
  { id: "b22", title: "Python Programming for Beginners", category: "books", price: 18, was: 24, where: "COMP 118", age: "6d", condition: "Like new", photo: "photo-1550399105-c4db5fb85c18", credit: "Ed Robertson" },
  { id: "b23", title: "Intro to Machine Learning", category: "books", price: 26, where: "COMP 191", age: "1d", condition: "Good", photo: "photo-1517770413964-df8ca61194a6", credit: "Jonas Jacobsson" },
  { id: "b24", title: "Macroeconomics, 10th ed.", category: "books", price: 24, where: "ECON 102", age: "4d", condition: "Good · some highlighting", photo: "photo-1650735310293-307be67b3236", credit: "dlxmedia.hu" },
  { id: "b25", title: "Intermediate Macroeconomics", category: "books", price: 30, was: 38, where: "ECON 202", age: "2d", condition: "Fair · cover worn", photo: "photo-1599488059863-ac95a7f49193", credit: "Vrînceanu Iulia" },
  { id: "b26", title: "Game Theory: An Introduction", category: "books", price: 21, where: "ECON 360", age: "3h", condition: "Like new · never opened", photo: "photo-1725869973689-425c74f79a48", credit: "Julia Taubitz" },
  { id: "b27", title: "Environmental Economics reader", category: "books", price: 9, where: "ECON 336", age: "8h", condition: "Good · notes in pencil", photo: "photo-1550399105-c4db5fb85c18", credit: "Ed Robertson" },
  { id: "b28", title: "Organic Chemistry, 8th ed.", category: "books", price: 35, was: 45, where: "CHEM 231", age: "1d", condition: "Like new", photo: "photo-1517770413964-df8ca61194a6", credit: "Jonas Jacobsson" },
  { id: "b29", title: "Organic Chemistry model kit", category: "books", price: 12, where: "CHEM 231", age: "2d", condition: "Good", photo: "photo-1650735310293-307be67b3236", credit: "dlxmedia.hu" },
  { id: "b30", title: "Chemistry: The Central Science", category: "books", price: 28, where: "CHEM 124", age: "3d", condition: "Good · some highlighting", photo: "photo-1599488059863-ac95a7f49193", credit: "Vrînceanu Iulia" },
  { id: "b31", title: "Biochemistry, 9th ed.", category: "books", price: 32, where: "CHEM 256", age: "5d", condition: "Fair · cover worn", photo: "photo-1725869973689-425c74f79a48", credit: "Julia Taubitz" },
  { id: "b32", title: "Conservation Biology textbook", category: "books", price: 20, was: 26, where: "BIOL 106", age: "6d", condition: "Like new · never opened", photo: "photo-1550399105-c4db5fb85c18", credit: "Ed Robertson" },
  { id: "b33", title: "Molecular Biology of the Cell", category: "books", price: 34, where: "BIOL 116", age: "1d", condition: "Good · notes in pencil", photo: "photo-1517770413964-df8ca61194a6", credit: "Jonas Jacobsson" },
  { id: "b34", title: "General Physics II textbook", category: "books", price: 27, was: 34, where: "PHYS 135", age: "4d", condition: "Like new", photo: "photo-1650735310293-307be67b3236", credit: "dlxmedia.hu" },
  { id: "b35", title: "Modern Physics, 3rd ed.", category: "books", price: 25, where: "PHYS 145", age: "2d", condition: "Good", photo: "photo-1599488059863-ac95a7f49193", credit: "Vrînceanu Iulia" },
  { id: "b36", title: "Introduction to Psychology, 11th ed.", category: "books", price: 18, where: "PSYC 100", age: "3h", condition: "Good · some highlighting", photo: "photo-1725869973689-425c74f79a48", credit: "Julia Taubitz" },
  { id: "b37", title: "Philosophy: The Basics", category: "books", price: 8, where: "PHIL 100", age: "8h", condition: "Fair · cover worn", photo: "photo-1550399105-c4db5fb85c18", credit: "Ed Robertson" },
  { id: "b38", title: "Logic: A Very Short Primer", category: "books", price: 7, was: 10, where: "PHIL 105", age: "1d", condition: "Like new · never opened", photo: "photo-1517770413964-df8ca61194a6", credit: "Jonas Jacobsson" },
  { id: "b39", title: "Ethics reader", category: "books", price: 10, where: "PHIL 110", age: "2d", condition: "Good · notes in pencil", photo: "photo-1650735310293-307be67b3236", credit: "dlxmedia.hu" },
  { id: "b40", title: "Modern Philosophy anthology", category: "books", price: 14, where: "PHIL 210", age: "3d", condition: "Like new", photo: "photo-1599488059863-ac95a7f49193", credit: "Vrînceanu Iulia" },
  { id: "b41", title: "The Federalist Papers", category: "books", price: 6, where: "PSCI 200", age: "5d", condition: "Good", photo: "photo-1725869973689-425c74f79a48", credit: "Julia Taubitz" },
  { id: "b42", title: "International Relations Theory", category: "books", price: 20, was: 24, where: "PSCI 260", age: "6d", condition: "Good · some highlighting", photo: "photo-1550399105-c4db5fb85c18", credit: "Ed Robertson" },
  { id: "b43", title: "US History since 1865", category: "books", price: 17, where: "HIST 102", age: "1d", condition: "Fair · cover worn", photo: "photo-1517770413964-df8ca61194a6", credit: "Jonas Jacobsson" },
  { id: "b44", title: "Modern Latin America, 9th ed.", category: "books", price: 19, where: "HIST 121", age: "4d", condition: "Like new · never opened", photo: "photo-1650735310293-307be67b3236", credit: "dlxmedia.hu" },
  { id: "b45", title: "A History of Modern Europe", category: "books", price: 22, was: 28, where: "HIST 132", age: "2d", condition: "Good · notes in pencil", photo: "photo-1599488059863-ac95a7f49193", credit: "Vrînceanu Iulia" },
  { id: "b46", title: "Modern East Asia sourcebook", category: "books", price: 12, where: "HIST 160", age: "3h", condition: "Like new", photo: "photo-1725869973689-425c74f79a48", credit: "Julia Taubitz" },
  { id: "b47", title: "Intensive Spanish workbook", category: "books", price: 25, where: "SPAN 112Y", age: "8h", condition: "Good", photo: "photo-1550399105-c4db5fb85c18", credit: "Ed Robertson" },
  { id: "b48", title: "French in Action textbook", category: "books", price: 23, where: "FREN 112Y", age: "1d", condition: "Good · some highlighting", photo: "photo-1517770413964-df8ca61194a6", credit: "Jonas Jacobsson" },
  { id: "b49", title: "Intro to Environmental Studies", category: "books", price: 16, where: "ENVS 112", age: "2d", condition: "Fair · cover worn", photo: "photo-1650735310293-307be67b3236", credit: "dlxmedia.hu" },
  { id: "b50", title: "Cultural Anthropology, 5th ed.", category: "books", price: 20, where: "ANTH 113", age: "3d", condition: "Like new · never opened", photo: "photo-1599488059863-ac95a7f49193", credit: "Vrînceanu Iulia" },
  { id: "b51", title: "Archaeology: Theories and Methods", category: "books", price: 22, where: "ANTH 112", age: "5d", condition: "Good · notes in pencil", photo: "photo-1725869973689-425c74f79a48", credit: "Julia Taubitz" },
  { id: "b52", title: "Homer's Odyssey (course edition)", category: "books", price: 9, where: "IPHS 112Y", age: "6d", condition: "Like new", photo: "photo-1550399105-c4db5fb85c18", credit: "Ed Robertson" },
  { id: "b53", title: "Music Theory workbook", category: "books", price: 15, was: 19, where: "MUSC 122Y", age: "1d", condition: "Good", photo: "photo-1517770413964-df8ca61194a6", credit: "Jonas Jacobsson" },
  { id: "b54", title: "Roman Civilization sourcebook", category: "books", price: 11, where: "CLAS 102", age: "4d", condition: "Good · some highlighting", photo: "photo-1650735310293-307be67b3236", credit: "dlxmedia.hu" },

  // Electronics
  { id: "e1", title: "24\" monitor", category: "electronics", price: 45, where: "Gund", age: "6h", condition: "Very good · HDMI cable included", photo: "photo-1547658718-1cdaa0852790", credit: "Daniel Korpai" },
  { id: "e2", title: "Over-ear headphones", category: "electronics", price: 55, was: 70, nextDrop: 50, where: "Old Kenyon", age: "2d", condition: "Good", photo: "photo-1618366712010-f4ae9c647dcb", credit: "Luke Peterson" },
  { id: "e3", title: "Bluetooth speaker", category: "electronics", price: 14, where: "Lewis", age: "12h", condition: "Like new", photo: "photo-1589003077984-894e133dabab", credit: "Habib Dadkhah" },
  { id: "e4", title: "Printer (ink included)", category: "electronics", price: 20, was: 35, nextDrop: 17, where: "Gund", age: "3d", condition: "Works · half ink left", photo: "photo-1708793699492-5fa208f52dcb", credit: "Joonas Sild" },
  { id: "e5", title: "Mechanical keyboard", category: "electronics", price: 30, where: "Caples", age: "1d", condition: "Very good", photo: "photo-1618384887929-16ec33fab9ef", credit: "Stefen Tan" },

  // Furniture
  { id: "f1", title: "Armchairs, pair, gray", category: "furniture", price: 40, was: 60, nextDrop: 35, where: "Caples", age: "3d", condition: "Good · small stain", photo: "photo-1520453714493-d85cdd7b033b", credit: "Steve A Johnson" },
  { id: "f2", title: "Bookshelf, white", category: "furniture", price: 25, where: "Bexley", age: "8h", condition: "Very good", photo: "photo-1602722053020-af31042989d5", credit: "Luisa Brimble" },
  { id: "f3", title: "Desk chair", category: "furniture", price: 35, was: 50, where: "Mather", age: "2d", condition: "Good", photo: "photo-1688578735352-9a6f2ac3b70a", credit: "EFFYDESK" },
  { id: "f4", title: "Floor lamp", category: "furniture", price: 0, was: 20, where: "Hanna", age: "2d", condition: "Good", photo: "photo-1494438639946-1ebd1d20bf85", credit: "David van Dijk" },
  { id: "f5", title: "Nightstand, blue", category: "furniture", price: 20, where: "Norton", age: "1d", condition: "Fair · scuffed top", photo: "photo-1593194632872-3d19dab6e278", credit: "Megan Bucknall" },

  // Kitchen
  { id: "k1", title: "Mini fridge, 3.1 cu ft", category: "kitchen", price: 28, was: 55, nextDrop: 22, where: "Mather", age: "2d", condition: "Very good · cleaned", photo: "photo-1540961403310-79825242906e", credit: "Humphrey M" },
  { id: "k2", title: "Microwave", category: "kitchen", price: 18, was: 25, nextDrop: 15, where: "McBride", age: "1d", condition: "Good", photo: "photo-1585659722983-3a675dabf23d", credit: "Erik Mclean" },
  { id: "k3", title: "Espresso machine", category: "kitchen", price: 40, where: "Leonard", age: "5h", condition: "Like new", photo: "photo-1608354580875-30bd4168b351", credit: "Nathan Dumlao" },
  { id: "k4", title: "Stovetop kettle", category: "kitchen", price: 0, where: "Mather", age: "1h", condition: "Good", photo: "photo-1594213114663-d94db9b17125", credit: "laura adai" },
  { id: "k5", title: "Pots and pans, 3 pieces", category: "kitchen", price: 0, was: 15, where: "Watson", age: "6h", photo: "photo-1584990347193-6bebebfeaeee", credit: "Cooker King" },

  // Clothing
  { id: "c1", title: "Puffer jacket, white, M", category: "clothing", price: 35, was: 45, where: "Old Kenyon", age: "2d", condition: "Like new", photo: "photo-1706765779494-2705542ebe74", credit: "CGXL MEDIA" },
  { id: "c2", title: "Leather jacket, black, L", category: "clothing", price: 40, where: "Hanna", age: "4d", condition: "Good", photo: "photo-1727515546577-f7d82a47b51d", credit: "Anna Evans" },
  { id: "c3", title: "Hiking boots, size 9", category: "clothing", price: 25, was: 30, where: "Lewis", age: "1d", condition: "Good · resoled", photo: "photo-1575987116913-e96e7d490b8a", credit: "Clay Banks" },
  { id: "c4", title: "Gray hoodie, S", category: "clothing", price: 0, where: "Norton", age: "3h", photo: "photo-1556821840-3a63f95609a7", credit: "Jannes Jacobs" },
  { id: "c5", title: "Backpack, black", category: "clothing", price: 15, where: "McBride", age: "2d", condition: "Good", photo: "photo-1553062407-98eeb64c6a62", credit: "Sun Lingyan" },

  // Sports
  { id: "s1", title: "Road bike, needs new tube", category: "sports", price: 60, was: 80, where: "Watson", age: "4d", condition: "Fair · needs new tube", photo: "photo-1485965120184-e220f721d03e", credit: "Robert Bye" },
  { id: "s2", title: "Yoga mat + 2 blocks", category: "sports", price: 0, where: "Caples", age: "30m", photo: "photo-1646239646963-b0b9be56d6b5", credit: "Samantha Sheppard" },
  { id: "s3", title: "Dumbbells, 2 x 15 lb", category: "sports", price: 30, where: "Bexley", age: "1d", condition: "Very good", photo: "photo-1638536532686-d610adfc8e5c", credit: "VD Photography" },
  { id: "s4", title: "Tennis racket", category: "sports", price: 20, was: 28, nextDrop: 18, where: "Leonard", age: "2d", condition: "Good · new grip", photo: "photo-1622163642998-1ea32b0bbc67", credit: "Hoi Pham" },
  { id: "s5", title: "Skateboard", category: "sports", price: 25, where: "Gund", age: "5h", condition: "Good", photo: "photo-1547447134-cd3f5c716030", credit: "Niket Nigde" },
];

// Newest first, so the grid mixes categories instead of showing them in blocks.
const minutes = (age: string) => parseInt(age) * ({ m: 1, h: 60, d: 1440 }[age.slice(-1)] ?? 1);
export const newestFirst = [...listings].sort((a, b) => minutes(a.age) - minutes(b.age));
