import { useState } from "react";
import {
  coupons,
  formatPrice,
  getCouponDiscount,
  getCouponStatus,
} from "./pricing";
import "./Coupons.css";

function formatExpiry(dateString) {
  // Add a time so the date is interpreted in the local timezone.
  const date = new Date(`${dateString}T12:00:00`);

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function CouponCard({ coupon, subtotal, appliedCode, bestCode, onApply }) {
  const status = getCouponStatus(coupon, subtotal);
  const isApplied = coupon.code === appliedCode;

  return (
    <article
      className={`coupon-card ${
        status.eligible ? "" : "coupon-card-unavailable"
      }`}
    >
      <div className="coupon-card-content">
        <div className="coupon-code-row">
          <span className="coupon-code">{coupon.code}</span>

          {coupon.code === bestCode && (
            <span className="coupon-best">BEST OFFER</span>
          )}
        </div>

        <h3>{coupon.title}</h3>
        <p>{coupon.description}</p>

        <p className="coupon-meta">
          Minimum order: {formatPrice(coupon.minOrder)}
          {" · "}
          Expires: {formatExpiry(coupon.expiresOn)}
        </p>

        {!status.eligible && <p className="coupon-reason">{status.reason}</p>}
      </div>

      {status.eligible &&
        (isApplied ? (
          <span className="coupon-applied-label">Applied</span>
        ) : (
          <button
            className="coupon-apply"
            type="button"
            onClick={() => onApply(coupon.code)}
          >
            Apply
          </button>
        ))}
    </article>
  );
}

function Coupons({ subtotal, appliedCode, onApply, onBack }) {
  const [enteredCode, setEnteredCode] = useState("");
  const [error, setError] = useState("");

  const availableCoupons = coupons.filter(
    (coupon) => getCouponStatus(coupon, subtotal).eligible,
  );

  const unavailableCoupons = coupons.filter(
    (coupon) => !getCouponStatus(coupon, subtotal).eligible,
  );

  const bestCoupon = availableCoupons.reduce((best, coupon) => {
    if (!best) return coupon;

    return getCouponDiscount(coupon, subtotal) >
      getCouponDiscount(best, subtotal)
      ? coupon
      : best;
  }, null);

  function handleManualApply(event) {
    event.preventDefault();

    const normalizedCode = enteredCode.trim().toUpperCase();

    if (!normalizedCode) {
      setError("Enter a coupon code first.");
      return;
    }

    const coupon = coupons.find((item) => item.code === normalizedCode);

    if (!coupon) {
      setError("We couldn't find that code. Check it and try again.");
      return;
    }

    const status = getCouponStatus(coupon, subtotal);

    if (!status.eligible) {
      setError(status.reason);
      return;
    }

    setError("");
    onApply(coupon.code);
  }

  return (
    <section className="coupons-page" aria-labelledby="coupons-title">
      <button className="text-button" type="button" onClick={onBack}>
        ← Back to bag
      </button>

      <div className="coupons-heading">
        <p className="eyebrow">A LITTLE EXTRA SAVING</p>
        <h1 id="coupons-title">
          Offers for you<span className="red-dot">.</span>
        </h1>
        <p>
          Your current product subtotal is {formatPrice(subtotal)}. You can use
          one coupon at a time.
        </p>
      </div>

      <form className="coupon-entry" onSubmit={handleManualApply} noValidate>
        <label htmlFor="coupon-code">Have a coupon code?</label>

        <div className="coupon-entry-row">
          <input
            id="coupon-code"
            type="text"
            value={enteredCode}
            onChange={(event) => {
              setEnteredCode(event.target.value);
              setError("");
            }}
            placeholder="Enter code"
            autoComplete="off"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "coupon-error" : undefined}
          />

          <button type="submit">APPLY CODE</button>
        </div>

        {error && (
          <p className="coupon-error" id="coupon-error" role="alert">
            {error}
          </p>
        )}
      </form>

      <section className="coupon-section" aria-labelledby="available-title">
        <h2 id="available-title">Available ({availableCoupons.length})</h2>

        {availableCoupons.length === 0 ? (
          <p className="coupon-empty">No offers available for this bag yet.</p>
        ) : (
          <div className="coupon-list">
            {availableCoupons.map((coupon) => (
              <CouponCard
                key={coupon.code}
                coupon={coupon}
                subtotal={subtotal}
                appliedCode={appliedCode}
                bestCode={bestCoupon?.code}
                onApply={onApply}
              />
            ))}
          </div>
        )}
      </section>

      <section className="coupon-section" aria-labelledby="unavailable-title">
        <h2 id="unavailable-title">
          Unavailable ({unavailableCoupons.length})
        </h2>

        {unavailableCoupons.length === 0 ? (
          <p className="coupon-empty">
            All current offers are available for this bag.
          </p>
        ) : (
          <div className="coupon-list">
            {unavailableCoupons.map((coupon) => (
              <CouponCard
                key={coupon.code}
                coupon={coupon}
                subtotal={subtotal}
                appliedCode={appliedCode}
                bestCode={bestCoupon?.code}
                onApply={onApply}
              />
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

export default Coupons;
