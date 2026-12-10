import { redirect } from "next/navigation";

// The v9 preview address from 2026-11-28. v9 is now the main page.
export default function V9Page() {
  redirect("/");
}
