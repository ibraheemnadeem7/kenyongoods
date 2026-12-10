import { redirect } from "next/navigation";

// The v8 preview address from 2026-11-07. v8 is now the main page.
export default function V8Page() {
  redirect("/");
}
