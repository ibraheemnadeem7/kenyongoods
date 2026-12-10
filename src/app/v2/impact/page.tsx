import { V10ImpactPage } from "@/components/v10/v10-impact-page";

export const metadata = {
  title: "Our impact · KenyonGoods",
  description: "How much stuff Kenyon students have kept out of the dumpster by passing it on.",
};

// /v2/impact: the impact page in the v10 look.
export default function V2Impact() {
  return <V10ImpactPage />;
}
