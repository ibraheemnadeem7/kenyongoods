// Addresses for the new-look site (2026-12-09). The main site lives at plain addresses (base ""); the sidebar preview
// under /v2. `toBase` turns an address meant for the other copy, an old /v3/… address, or an original-site address
// into its page in the copy you're in, so links stay inside it: /sell/messages becomes the Selling tab of Messages,
// "/?cat=…" or "/?type=…" the browse page, and in /v2 every page gets /v2 in front. Sign-in, auth and API addresses
// are left alone (there's one sign-in for all). Returns null when there's nothing to change.
const pages = ["/browse", "/listings", "/messages", "/sell", "/u", "/profile/edit", "/impact"];

const under = (href: string, p: string) => href === p || href.startsWith(`${p}/`) || href.startsWith(`${p}?`) || href.startsWith(`${p}#`);

export function toBase(href: string, base: "" | "/v2"): string | null {
  if (!href.startsWith("/") || href.startsWith("//")) return null;
  if (under(href, "/v3")) return toBase(href.slice(3) || "/", base) ?? (href.slice(3) || "/");
  if (under(href, "/v2")) return base === "/v2" ? null : toBase(href.slice(3) || "/", base) ?? (href.slice(3) || "/");
  const [path, rest = ""] = href.split(/(?=[?#])/);
  if (path === "/sell/messages") return `${base}/messages?tab=selling`;
  if (path.startsWith("/sell/messages/")) return `${base}/messages/${path.slice("/sell/messages/".length)}?tab=selling`;
  if (path === "/" && /[?&](cat|type|view)=/.test(rest)) return `${base}/browse${rest}`;
  if (base === "") return null;
  if (path === "/") return `/v2${rest}`;
  if (pages.some((p) => path === p || path.startsWith(`${p}/`))) return `/v2${path}${rest}`;
  return null;
}
