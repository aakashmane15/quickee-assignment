import { formatPrice } from "./pricing";
import "./Success.css";

function formatDateTime(value) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

function Success({ order, onContinueShopping }) {
  const isCashOnDelivery = order.paymentMethod === "Cash on delivery";

  return (
    <section className="success-page" aria-labelledby="success-title">
      <div className="success-mark" aria-hidden="true">
        ✓
      </div>

      <p className="eyebrow">DEMO ORDER CONFIRMED</p>

      <h1 id="success-title">
        Order placed<span className="red-dot">.</span>
      </h1>

      <p className="success-intro">
        Your simulated order is complete. No real purchase or payment has been
        made.
      </p>

      <div className="success-receipt">
        <h2>Order details</h2>

        <div className="success-detail">
          <span>Order ID</span>
          <strong>{order.id}</strong>
        </div>

        <div className="success-detail">
          <span>Placed on</span>
          <span>{formatDateTime(order.placedAt)}</span>
        </div>

        <div className="success-detail">
          <span>Payment method</span>
          <span>{order.paymentMethod}</span>
        </div>

        <div className="success-detail">
          <span>{isCashOnDelivery ? "Amount due" : "Demo amount paid"}</span>
          <strong>{formatPrice(order.amount)}</strong>
        </div>

        <div className="success-detail">
          <span>Estimated delivery</span>
          <span>{formatDate(order.estimatedDelivery)}</span>
        </div>

        <div className="success-items">
          <h2>Items in your order</h2>

          {order.items.map((item) => (
            <div
              className="success-item"
              key={`${item.productId}-${item.variant}`}
            >
              <img src={item.image} alt={item.imageAlt} />

              <div>
                <strong>{item.name}</strong>
                <p>
                  {item.variant} · Quantity {item.quantity}
                </p>
              </div>

              <strong>{formatPrice(item.lineTotal)}</strong>
            </div>
          ))}
        </div>
      </div>

      <button
        className="primary-link success-action"
        type="button"
        onClick={onContinueShopping}
      >
        CONTINUE SHOPPING <span aria-hidden="true">↗</span>
      </button>
    </section>
  );
}

export default Success;
