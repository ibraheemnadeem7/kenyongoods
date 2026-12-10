import { ListingPhoto } from "./listing-photo";

// "One account does both" on the sign-in page (docs/feature-inventory.md 4.3): a Buy example and a Sell example,
// as two listing cards with a badge each. Sample photos from Unsplash.
export function LoginExamples() {
  const cards = [
    { word: "Buy", photo: "photo-1688578735352-9a6f2ac3b70a", alt: "Desk chair", badge: "$35", color: "bg-km-red", category: "furniture" as const },
    { word: "Sell", photo: "photo-1578357078586-491adf1aa5ba", alt: "Two people shaking hands", badge: "Sold", color: "bg-km-green", category: "furniture" as const },
  ];
  return (
    <section aria-label="One account to buy and sell" className="mt-12 lg:mt-0">
      <p className="text-[14px] font-medium text-km-text-3">One account does both</p>
      <div className="mt-3 grid grid-cols-2 gap-4">
        {cards.map((c) => (
          <div key={c.word}>
            <div className="relative aspect-square overflow-hidden rounded-km-photo bg-km-fill">
              <ListingPhoto photo={c.photo} title={c.alt} category={c.category} sizes="(min-width: 1024px) 260px, 220px" />
              <span className={`absolute left-2 top-2 inline-flex h-6 items-center rounded-km-badge px-2 text-[12px] font-medium text-white ${c.color}`}>{c.badge}</span>
            </div>
            <p className="mt-2 font-km-display text-[20px] font-bold">{c.word}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
