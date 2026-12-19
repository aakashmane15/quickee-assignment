import { products } from "./products";
import { calculatePrices, coupons } from "./pricing";

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

function Bag({
  bag,
  setBag,
  onContinueShopping,
  coupon = null,
  onOpenCoupons,
  onRemoveCoupon,
}) {
  // Match each saved bag entry with its full product information.
  const items = bag
    .map((entry) => {
      const product = products.find((item) => item.id === entry.productId);

      return product ? { ...entry, product } : null;
    })
    .filter(Boolean);

  const {
    totalMrp,
    productDiscount,
    couponDiscount,
    deliveryFee,
    amountPayable,
    amountForFreeDelivery,
  } = calculatePrices(items, coupons);

  function changeQuantity(productId, variant, change) {
    setBag((currentBag) =>
      currentBag.map((item) => {
        if (item.productId === productId && item.variant === variant) {
          return {
            ...item,
            quantity: Math.max(1, item.quantity + change),
          };
        }

        return item;
      }),
    );
  }

  function removeItem(productId, variant) {
    setBag((currentBag) =>
      currentBag.filter(
        (item) => !(item.productId === productId && item.variant === variant),
      ),
    );
  }

  function changeVariant(productId, oldVariant, newVariant) {
    if (oldVariant === newVariant) return;

    setBag((currentBag) => {
      const originalItem = currentBag.find(
        (item) => item.productId === productId && item.variant === oldVariant,
      );

      if (!originalItem) return currentBag;

      const matchingItem = currentBag.find(
        (item) => item.productId === productId && item.variant === newVariant,
      );

      // If the new variant already exists in the bag, merge quantities.
      if (matchingItem) {
        return currentBag
          .filter(
            (item) =>
              !(item.productId === productId && item.variant === oldVariant),
          )
          .map((item) =>
            item.productId === productId && item.variant === newVariant
              ? {
                  ...item,
                  quantity: item.quantity + originalItem.quantity,
                }
              : item,
          );
      }

      return currentBag.map((item) =>
        item.productId === productId && item.variant === oldVariant
          ? { ...item, variant: newVariant }
          : item,
      );
    });
  }

  if (items.length === 0) {
    return (
      <section className="bag-page" aria-labelledby="bag-title">
        <button
          className="text-button"
          type="button"
          onClick={onContinueShopping}
        >
          ← Continue shopping
        </button>

        <div className="empty-bag">
          <p className="eyebrow">YOUR BAG</p>
          <h1 id="bag-title">Nothing in here yet.</h1>
          <p>When you find something you like, add it to your bag.</p>

          <button
            className="primary-link"
            type="button"
            onClick={onContinueShopping}
          >
            EXPLORE PRODUCTS <span aria-hidden="true">↗</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="bag-page" aria-labelledby="bag-title">
      <button
        className="text-button"
        type="button"
        onClick={onContinueShopping}
      >
        ← Continue shopping
      </button>

      <div className="bag-heading">
        <div>
          <p className="eyebrow">A LITTLE CLOSER TO YOURS</p>
          <h1 id="bag-title">
            Your bag<span className="red-dot">.</span>
          </h1>
        </div>

        <p>
          {items.reduce((total, item) => total + item.quantity, 0)}{" "}
          {items.reduce((total, item) => total + item.quantity, 0) === 1
            ? "item"
            : "items"}
        </p>
      </div>

      <div className="bag-layout">
        <div>
          <div className="delivery-notice">
            {amountForFreeDelivery > 0 ? (
              <span>
                Add <strong>{formatPrice(amountForFreeDelivery)}</strong> more
                for free delivery.
              </span>
            ) : (
              <span>You&apos;ve unlocked free delivery.</span>
            )}
          </div>

          <div className="bag-items">
            {items.map((item) => (
              <article
                className="bag-item"
                key={`${item.productId}-${item.variant}`}
              >
                <img
                  className="bag-item-image"
                  src={item.product.image}
                  alt={item.product.imageAlt}
                />

                <div className="bag-item-details">
                  <p className="product-brand">{item.product.brand}</p>
                  <h2>{item.product.name}</h2>

                  <p className="bag-item-price">
                    {formatPrice(item.product.price)}
                    <span> each</span>
                  </p>

                  <label
                    className="variant-label"
                    htmlFor={`bag-variant-${item.productId}-${item.variant}`}
                  >
                    Option
                  </label>

                  <select
                    id={`bag-variant-${item.productId}-${item.variant}`}
                    className="bag-variant-select"
                    value={item.variant}
                    onChange={(event) =>
                      changeVariant(
                        item.productId,
                        item.variant,
                        event.target.value,
                      )
                    }
                  >
                    {item.product.variants.map((variant) => (
                      <option key={variant} value={variant}>
                        {variant}
                      </option>
                    ))}
                  </select>

                  <div className="bag-item-actions">
                    <div
                      className="quantity-stepper"
                      aria-label={`Quantity for ${item.product.name}`}
                    >
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.product.name}`}
                        onClick={() =>
                          changeQuantity(item.productId, item.variant, -1)
                        }
                        disabled={item.quantity <= 1}
                      >
                        −
                      </button>

                      <span aria-live="polite">{item.quantity}</span>

                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.product.name}`}
                        onClick={() =>
                          changeQuantity(item.productId, item.variant, 1)
                        }
                      >
                        +
                      </button>
                    </div>

                    <button
                      className="remove-button"
                      type="button"
                      onClick={() => removeItem(item.productId, item.variant)}
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <strong className="bag-line-total">
                  {formatPrice(item.product.price * item.quantity)}
                </strong>
              </article>
            ))}
          </div>
        </div>

        <aside className="price-summary" aria-labelledby="summary-title">
          <h2 id="summary-title">Price details</h2>

          <div className="summary-row">
            <span>Total MRP</span>
            <span>{formatPrice(totalMrp)}</span>
          </div>

          <div className="summary-row">
            <span>Product discount</span>
            <span className="savings">− {formatPrice(productDiscount)}</span>
          </div>

          <div className="summary-row">
            <span>Coupon discount</span>
            <span>− {formatPrice(couponDiscount)}</span>
          </div>

          <div className="summary-row">
            <span>Delivery fee</span>
            <span>{deliveryFee === 0 ? "FREE" : formatPrice(deliveryFee)}</span>
          </div>

          <div className="summary-row summary-total">
            <span>Amount payable</span>
            <span>{formatPrice(amountPayable)}</span>
          </div>

          <div className="coupon-controls">
            {coupon ? (
              <div>
                <p>
                  <strong>{coupon.code}</strong> applied
                </p>

                <button
                  className="text-button"
                  type="button"
                  onClick={onRemoveCoupon}
                >
                  Remove coupon
                </button>
              </div>
            ) : (
              <p>No coupon applied yet.</p>
            )}

            <button
              className="text-button"
              type="button"
              onClick={onOpenCoupons}
              disabled={!onOpenCoupons}
            >
              {coupon ? "Change coupon" : "View coupons"} →
            </button>
          </div>

          <p className="summary-note">
            Checkout will be added in the next step.
          </p>

          <button className="checkout-button" type="button" disabled>
            Continue to checkout
          </button>
        </aside>
      </div>
    </section>
  );
}

export default Bag;
