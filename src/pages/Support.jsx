import ComingSoon from "./ComingSoon.jsx";
import DonationReport from "../components/DonationReport.jsx";
import { usePage } from "../lib/usePage.js";

export default function Support() {
  usePage("Support the mission", "Soon you'll be able to help pay for free details for veterans and families in need. See every dollar raised and spent.");
  return (
    <>
      <ComingSoon tint="tint-2" title="Support the" highlight="mission">
        <p className="lead">Soon you'll be able to help pay for free details for veterans and families in need.</p>
        <p className="muted">Free Detail Guy is not a 501(c)(3) nonprofit yet, so gifts are not tax-deductible. I'll update this page when that changes.</p>
      </ComingSoon>

      <section className="section tint-1" aria-labelledby="money-heading">
        <div className="wrap">
          <h2 id="money-heading">Where every penny goes</h2>
          <p className="lead">Every dollar raised and every dollar spent, out in the open.</p>
          <DonationReport />
        </div>
      </section>
    </>
  );
}
