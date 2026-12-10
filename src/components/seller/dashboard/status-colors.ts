import type { Status } from "../seller-data";

// One color per listing status, used by the status bar and the dots in the listings table.
// Checked with the dataviz palette validator on white (adjacent-pair CVD and normal-vision separation pass;
// the lilac is under 3:1 contrast, so every use also has a visible text label).
export const statusColor: Record<Status, string> = { active: "#6d28d9", free: "#c084fc", sold: "#0d9488" };
export const statusLabel: Record<Status, string> = { active: "For sale", free: "Free", sold: "Sold" };
export const statusOrder: Status[] = ["active", "free", "sold"];
