import { V10Dashboard } from "@/components/v10/v10-dashboard";

export const metadata = { title: "Dashboard · KenyonGoods" };

// /v3/sell/dashboard: how your listings are doing, in the v10 look.
export default function V3Dashboard() {
  return <V10Dashboard />;
}
