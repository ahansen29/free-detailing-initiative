// The money report: what's been donated and where every penny went.
// Update src/data/donations.json, push, and the site updates.
//
//   "updated":  the date you last updated it, e.g. "2027-01-31"
//   "raised":   total donations received so far, in dollars, e.g. 1250.50
//   "spending": one line per expense, any order (newest shows first):
//     { "date": "2027-01-05", "what": "Microfiber towels (24)", "category": "Supplies", "amount": 32.40 }
//
// Keep categories short and reuse the same names: "Supplies", "Free details", "Equipment",
// "Water and power", "Gas". Never put a person's name, plate or address in "what".
import raw from "../data/donations.json";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export const formatMoney = (n) => money.format(Number(n) || 0);

const spending = (raw.spending || [])
  .filter((s) => s && Number(s.amount) > 0)
  .map((s) => ({ ...s, amount: Number(s.amount) }))
  .sort((a, b) => String(b.date).localeCompare(String(a.date)));

const spent = spending.reduce((sum, s) => sum + s.amount, 0);

// Total per category, biggest first
const totals = {};
for (const s of spending) {
  const key = s.category || "Other";
  totals[key] = (totals[key] || 0) + s.amount;
}
const byCategory = Object.entries(totals)
  .map(([category, amount]) => ({ category, amount, share: spent ? amount / spent : 0 }))
  .sort((a, b) => b.amount - a.amount);

export const report = {
  updated: raw.updated || "",
  raised: Number(raw.raised) || 0,
  spent,
  onHand: (Number(raw.raised) || 0) - spent,
  byCategory,
  spending
};
