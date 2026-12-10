// Which conversations the inbox lists: all, the ones where you're buying, or the ones where you're selling.
export type InboxTab = "all" | "buying" | "selling";

export const tabOf = (raw: string | string[] | undefined): InboxTab => {
  const v = Array.isArray(raw) ? raw[0] : raw;
  return v === "buying" || v === "selling" ? v : "all";
};
