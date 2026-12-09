// "Where every penny goes": totals, a breakdown by category, and every expense.
// All numbers come from src/data/donations.json (see src/lib/donations.js).
import Pop from "./Pop.jsx";
import { report, formatMoney } from "../lib/donations.js";
import { formatDate } from "../lib/episodes.js";

export default function DonationReport() {
  const { raised, spent, onHand, byCategory, spending, updated } = report;
  const biggest = byCategory[0]?.amount || 1;

  return (
    <div className="report">
      <div className="report-tiles">
        <Pop className="report-tile">
          <span className="label">Raised</span>
          <span className="report-num">{formatMoney(raised)}</span>
        </Pop>
        <Pop className="report-tile">
          <span className="label">Spent</span>
          <span className="report-num">{formatMoney(spent)}</span>
        </Pop>
        <Pop className="report-tile">
          <span className="label">On hand</span>
          <span className="report-num">{formatMoney(onHand)}</span>
        </Pop>
      </div>

      {spending.length === 0 ? (
        <p className="report-empty">
          Nothing raised or spent yet. Donations aren't open. When they are, every dollar in
          and every dollar out shows up here.
        </p>
      ) : (
        <>
          <h3 className="report-heading">Where it went</h3>
          {/* One bar per category, longest = biggest. Value and share are written out, so color isn't needed to read it. */}
          <ul className="report-bars">
            {byCategory.map((c) => (
              <li key={c.category}>
                <span className="report-bar-label">
                  <span>{c.category}</span>
                  <span className="report-bar-value">
                    {formatMoney(c.amount)} <span className="muted">&middot; {Math.round(c.share * 100)}%</span>
                  </span>
                </span>
                <span className="report-bar-track" aria-hidden="true">
                  <span className="report-bar-fill" style={{ width: `${(c.amount / biggest) * 100}%` }} />
                </span>
              </li>
            ))}
          </ul>

          <details className="report-ledger">
            <summary>See every expense ({spending.length})</summary>
            <table>
              <caption className="visually-hidden">Every expense, newest first</caption>
              <thead>
                <tr><th scope="col">Date</th><th scope="col">What</th><th scope="col" className="num">Amount</th></tr>
              </thead>
              <tbody>
                {spending.map((s, i) => (
                  <tr key={`${s.date}-${i}`}>
                    <td className="nowrap">{formatDate(s.date) || "—"}</td>
                    <td>{s.what}<span className="caption ledger-cat">{s.category || "Other"}</span></td>
                    <td className="num">{formatMoney(s.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
      {updated && <p className="caption">Last updated {formatDate(updated)}.</p>}
    </div>
  );
}
