import { useEffect, useMemo, useState } from "react";
import { products } from "./products";
import Bag from "./Bag";
import Coupons from "./Coupons";
import Checkout from "./Checkout";
import Success from "./Success";
import { calculatePrices, coupons, getCouponStatus } from "./pricing";

const BAG_STORAGE_KEY = "aakash-assignment-bag";
const COUPON_STORAGE_KEY = "aakash-assignment-coupon";

// Format prices using Indian currency formatting.
const formatPrice = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

function readSavedBag() {
  try {
    const savedBag = localStorage.getItem(BAG_STORAGE_KEY);

    if (!savedBag) {
      return [];
    }

    const parsedBag = JSON.parse(savedBag);

    return Array.isArray(parsedBag) ? parsedBag : [];
  } catch {
    // If browser storage is unavailable or contains invalid data,
    // start with an empty bag rather than breaking the page.
    return [];
  }
}

function readSavedCoupon() {
  try {
    return localStorage.getItem(COUPON_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

function ProductCard({ product, onAddToBag }) {
  const [variant, setVariant] = useState("");
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const discountPercent = Math.round(
    ((product.mrp - product.price) / product.mrp) * 100,
  );

  function handleAdd() {
    if (!variant) {
      return;
    }

    onAddToBag(product, variant);
  }

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        {!imageLoaded && !imageFailed && (
          <div className="product-image-placeholder" aria-hidden="true" />
        )}

        {!imageFailed ? (
          <img
            className={`product-image ${
              imageLoaded ? "" : "product-image-loading"
            }`}
            src={product.image}
            alt={product.imageAlt}
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="product-image-error">Image unavailable</div>
        )}

        <span className="discount-badge">{discountPercent}% OFF</span>
      </div>

      <div className="product-info">
        <p className="product-brand">{product.brand}</p>

        <h3 className="product-name">{product.name}</h3>

        <div className="product-prices">
          <span className="product-price">{formatPrice(product.price)}</span>

          <span className="product-mrp">
            <span className="sr-only">Original price </span>
            {formatPrice(product.mrp)}
          </span>
        </div>

        <label className="variant-label" htmlFor={`variant-${product.id}`}>
          Choose an option
        </label>

        <select
          id={`variant-${product.id}`}
          className="variant-select"
          value={variant}
          onChange={(event) => setVariant(event.target.value)}
        >
          <option value="">Select an option</option>

          {product.variants.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>

        <button
          className="add-button"
          type="button"
          onClick={handleAdd}
          disabled={!variant}
        >
          Add to bag
        </button>
      </div>
    </article>
  );
}

function getBagSubtotal(bag) {
  return bag.reduce((total, entry) => {
    const product = products.find((item) => item.id === entry.productId);

    return product ? total + product.price * entry.quantity : total;
  }, 0);
}

function App() {
  const [bag, setBag] = useState(readSavedBag);
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("featured");
  const [message, setMessage] = useState("");
  const [screen, setScreen] = useState("listing");
  const [appliedCode, setAppliedCode] = useState(() => {
    const savedCode = readSavedCoupon();

    const savedCoupon = coupons.find((coupon) => coupon.code === savedCode);

    return savedCoupon &&
      getCouponStatus(savedCoupon, getBagSubtotal(bag)).eligible
      ? savedCode
      : "";
  });
  const [order, setOrder] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bag));
    } catch {
      // The app still works for this session if storage is blocked.
    }
  }, [bag]);

  const bagCount = bag.reduce((total, item) => total + item.quantity, 0);

  const subtotal = getBagSubtotal(bag);

  const selectedCoupon =
    coupons.find((coupon) => coupon.code === appliedCode) || null;

  // An offer must still qualify after the bag changes.
  const activeCoupon =
    selectedCoupon && getCouponStatus(selectedCoupon, subtotal).eligible
      ? selectedCoupon
      : null;

  const checkoutItems = bag
    .map((entry) => {
      const product = products.find((item) => item.id === entry.productId);

      return product ? { ...entry, product } : null;
    })
    .filter(Boolean);

  const checkoutPrices = calculatePrices(checkoutItems, activeCoupon);

  useEffect(() => {
    try {
      if (appliedCode) {
        localStorage.setItem(COUPON_STORAGE_KEY, appliedCode);
      } else {
        localStorage.removeItem(COUPON_STORAGE_KEY);
      }
    } catch {
      // The coupon still works for the current session if storage is blocked.
    }
  }, [appliedCode]);

  const visibleProducts = useMemo(() => {
    const filtered = products.filter((product) => {
      return category === "All" || product.category === category;
    });

    const sorted = [...filtered];

    if (sortBy === "price-low") {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-high") {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === "discount") {
      sorted.sort((a, b) => {
        const discountA = (a.mrp - a.price) / a.mrp;
        const discountB = (b.mrp - b.price) / b.mrp;

        return discountB - discountA;
      });
    }

    return sorted;
  }, [category, sortBy]);

  function updateBag(update) {
    const nextBag = typeof update === "function" ? update(bag) : update;

    const nextSubtotal = getBagSubtotal(nextBag);

    if (
      selectedCoupon &&
      !getCouponStatus(selectedCoupon, nextSubtotal).eligible
    ) {
      setAppliedCode("");
    }

    setBag(nextBag);
  }

  function addToBag(product, variant) {
    setBag((currentBag) => {
      const existingItem = currentBag.find(
        (item) => item.productId === product.id && item.variant === variant,
      );

      if (existingItem) {
        return currentBag.map((item) => {
          if (item.productId === product.id && item.variant === variant) {
            return { ...item, quantity: item.quantity + 1 };
          }

          return item;
        });
      }

      return [
        ...currentBag,
        {
          productId: product.id,
          variant,
          quantity: 1,
        },
      ];
    });

    setMessage(`${product.name} added to your bag.`);
  }

  function completeOrder(details) {
    const placedAt = new Date();
    const estimatedDelivery = new Date(placedAt);

    estimatedDelivery.setDate(estimatedDelivery.getDate() + 3);

    const orderSnapshot = {
      id: `DEMO-${Date.now()}`,
      placedAt: placedAt.toISOString(),
      estimatedDelivery: estimatedDelivery.toISOString(),
      paymentMethod: details.paymentMethod,
      amount: checkoutPrices.amountPayable,
      items: checkoutItems.map((item) => ({
        productId: item.productId,
        variant: item.variant,
        quantity: item.quantity,
        name: item.product.name,
        image: item.product.image,
        imageAlt: item.product.imageAlt,
        lineTotal: item.product.price * item.quantity,
      })),
    };

    setOrder(orderSnapshot);
    setScreen("success");
    window.scrollTo(0, 0);
  }

  return (
    <div className="site-shell">
      <div className="announcement">
        <span>AAKASH&apos;S ASSIGNMENT</span>
        <span>A SHOPPING FLOW DEMO</span>
      </div>

      <header className="site-header">
        <a
          className="wordmark"
          href="#top"
          aria-label="Aakash's Assignment home"
          onClick={() => setScreen("listing")}
        >
          Aakash&apos;s Assignment<span>.</span>
        </a>

        <div className="header-right">
          <span className="header-note">ACCESSORIES FOR EVERY DAY</span>

          <button
            className="bag-button"
            type="button"
            aria-label={`Open bag, ${bagCount} items`}
            onClick={() => {
              setScreen("bag");
              window.scrollTo(0, 0);
            }}
          >
            BAG <span className="bag-count">{bagCount}</span>
          </button>
        </div>
      </header>

      <main id="top">
        {screen === "listing" ? (
          <>
            <section className="hero" aria-labelledby="hero-title">
              <div className="hero-content">
                <p className="eyebrow">A SMALL COLLECTION OF ACCESSORIES</p>

                <h1 id="hero-title">
                  The everyday
                  <br />
                  edit<span className="red-dot">.</span>
                </h1>

                <p className="hero-description">
                  Browse a selection of bags and accessories for everyday plans.
                </p>

                <a className="primary-link" href="#the-edit">
                  SHOP THE COLLECTION <span aria-hidden="true">↗</span>
                </a>
              </div>

              <div className="hero-art" aria-hidden="true">
                <span className="art-small">A SHOPPING FLOW DEMO</span>
                <span className="art-number">
                  01
                  <br />
                  12
                </span>
                <span className="art-bottom">AAKASH&apos;S ASSIGNMENT</span>
              </div>
            </section>

            <section className="collection" id="the-edit">
              <div className="collection-heading">
                <div>
                  <p className="eyebrow">THE COLLECTION</p>
                  <h2>
                    Shop accessories<span className="red-dot">.</span>
                  </h2>
                </div>

                <p className="collection-count">
                  {visibleProducts.length}{" "}
                  {visibleProducts.length === 1 ? "product" : "products"}
                </p>
              </div>

              <div className="collection-controls">
                <div className="control-group">
                  <label htmlFor="category">Category</label>

                  <select
                    id="category"
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                  >
                    <option value="All">All products</option>
                    <option value="Bags">Bags</option>
                  </select>
                </div>

                <div className="control-group">
                  <label htmlFor="sort">Sort by</label>

                  <select
                    id="sort"
                    value={sortBy}
                    onChange={(event) => setSortBy(event.target.value)}
                  >
                    <option value="featured">Featured</option>
                    <option value="price-low">Price: low to high</option>
                    <option value="price-high">Price: high to low</option>
                    <option value="discount">Biggest discount</option>
                  </select>
                </div>
              </div>

              <p className="bag-message" role="status" aria-live="polite">
                {message}
              </p>

              {visibleProducts.length === 0 ? (
                <div className="empty-products">
                  <p>No products found in this category.</p>

                  <button type="button" onClick={() => setCategory("All")}>
                    Show all products
                  </button>
                </div>
              ) : (
                <div className="product-grid">
                  {visibleProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onAddToBag={addToBag}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        ) : screen === "bag" ? (
          <Bag
            bag={bag}
            setBag={updateBag}
            coupon={activeCoupon}
            onCheckout={() => {
              setScreen("checkout");
              window.scrollTo(0, 0);
            }}
            onOpenCoupons={() => {
              setScreen("coupons");
              window.scrollTo(0, 0);
            }}
            onRemoveCoupon={() => setAppliedCode("")}
            onContinueShopping={() => {
              setScreen("listing");
              window.scrollTo(0, 0);
            }}
          />
        ) : screen === "coupons" ? (
          <Coupons
            subtotal={subtotal}
            appliedCode={activeCoupon?.code || ""}
            onApply={(code) => {
              setAppliedCode(code);
              setScreen("bag");
              window.scrollTo(0, 0);
            }}
            onBack={() => {
              setScreen("bag");
              window.scrollTo(0, 0);
            }}
          />
        ) : screen === "checkout" ? (
          <Checkout
            items={checkoutItems}
            prices={checkoutPrices}
            onBack={() => {
              setScreen("bag");
              window.scrollTo(0, 0);
            }}
            onSuccess={completeOrder}
          />
        ) : order ? (
          <Success
            order={order}
            onContinueShopping={() => {
              setBag([]);
              setAppliedCode("");
              setOrder(null);
              setMessage("");
              setScreen("listing");
              window.scrollTo(0, 0);
            }}
          />
        ) : (
          <p>There is no demo order to display.</p>
        )}
      </main>

      <footer className="site-footer">
        Made with <span className="heart">♥</span> by Aakash Mane
      </footer>
    </div>
  );
}

export default App;
