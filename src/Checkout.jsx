import { useEffect, useRef, useState } from "react";
import { formatPrice } from "./pricing";
import "./Checkout.css";

const DEMO_CARDS = [
  {
    number: "4111111111111111",
    network: "Visa",
    display: "4111 1111 1111 1111",
  },
  {
    number: "5555555555554444",
    network: "Mastercard",
    display: "5555 5555 5555 4444",
  },
  {
    number: "6070000000000000",
    network: "RuPay",
    display: "6070 0000 0000 0000",
  },
];

const BANKS = [
  "State Bank of India",
  "HDFC Bank",
  "ICICI Bank",
  "Axis Bank",
  "Kotak Mahindra Bank",
  "Bank of Baroda",
  "Punjab National Bank",
  "Canara Bank",
  "Union Bank of India",
  "Bank of India",
  "Indian Bank",
  "Indian Overseas Bank",
  "Central Bank of India",
  "UCO Bank",
  "Bank of Maharashtra",
  "IDBI Bank",
  "IndusInd Bank",
  "Federal Bank",
  "Yes Bank",
  "IDFC FIRST Bank",
];

const SAVED_ADDRESS = {
  name: "Demo Customer",
  line: "12 Example Street, Andheri West",
  city: "Mumbai",
  state: "Maharashtra",
  pincode: "400053",
};

function formatCardNumber(value) {
  return value
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(.{4})/g, "$1 ")
    .trim();
}

function formatExpiry(value) {
  const digits = value.replace(/\D/g, "").slice(0, 4);

  if (digits.length <= 2) {
    return digits;
  }

  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function isValidExpiry(value) {
  if (!/^\d{2}\/\d{2}$/.test(value)) {
    return false;
  }

  const [monthText, yearText] = value.split("/");
  const month = Number(monthText);
  const year = 2000 + Number(yearText);

  if (month < 1 || month > 12) {
    return false;
  }

  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1;

  return year > currentYear || (year === currentYear && month >= currentMonth);
}

function Checkout({ items, prices, onBack, onSuccess }) {
  const [addressChoice, setAddressChoice] = useState("saved");
  const [newAddress, setNewAddress] = useState({
    name: "",
    line: "",
    city: "",
    state: "",
    pincode: "",
  });

  const [method, setMethod] = useState("");
  const [upiChoice, setUpiChoice] = useState("");
  const [upiId, setUpiId] = useState("");
  const [upiTouched, setUpiTouched] = useState(false);
  const [bank, setBank] = useState("");

  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");

  const [processing, setProcessing] = useState(false);
  const processingRef = useRef(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      window.clearTimeout(timerRef.current);
    };
  }, []);

  const selectedAddress =
    addressChoice === "saved" ? SAVED_ADDRESS : newAddress;

  const addressValid =
    selectedAddress.name.trim().length >= 2 &&
    selectedAddress.line.trim().length >= 5 &&
    selectedAddress.city.trim().length >= 2 &&
    selectedAddress.state.trim().length >= 2 &&
    /^\d{6}$/.test(selectedAddress.pincode);

  const normalizedCardNumber = cardNumber.replace(/\s/g, "");

  const selectedDemoCard = DEMO_CARDS.find(
    (card) => card.number === normalizedCardNumber,
  );

  const cardValid =
    Boolean(selectedDemoCard) &&
    isValidExpiry(cardExpiry) &&
    cardCvv === "123" &&
    cardName.trim().toUpperCase() === "TEST USER";

  const normalizedUpiId = upiId.trim().toLowerCase();

  const upiFormatValid = /^[a-z0-9][a-z0-9._-]+@[a-z][a-z0-9.-]+$/i.test(
    normalizedUpiId,
  );

  const demoUpiValid = upiFormatValid && normalizedUpiId === "demo@upi";

  const upiValid =
    ["Google Pay", "PhonePe", "Paytm"].includes(upiChoice) ||
    (upiChoice === "id" && demoUpiValid);

  const codAvailable = prices.amountPayable < 5000;

  let methodValid = false;

  if (method === "upi") {
    methodValid = upiValid;
  } else if (method === "card") {
    methodValid = cardValid;
  } else if (method === "bank") {
    methodValid = BANKS.includes(bank);
  } else if (method === "cod") {
    methodValid = codAvailable;
  }

  const canPay = items.length > 0 && addressValid && methodValid && !processing;

  function updateAddress(field, value) {
    setNewAddress((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function getPaymentLabel() {
    if (method === "upi") {
      return upiChoice === "id" ? "UPI ID" : `UPI · ${upiChoice}`;
    }

    if (method === "card") {
      return `Card · ${selectedDemoCard.network}`;
    }

    if (method === "bank") {
      return `Net banking · ${bank}`;
    }

    return "Cash on delivery";
  }

  function handlePay() {
    // The ref also blocks a second click before React re-renders.
    if (!canPay || processingRef.current) {
      return;
    }

    processingRef.current = true;
    setProcessing(true);

    const orderDetails = {
      paymentMethod: getPaymentLabel(),
      address: { ...selectedAddress },
    };

    timerRef.current = window.setTimeout(() => {
      onSuccess(orderDetails);
    }, 1200);
  }

  const payLabel = processing
    ? "Processing demo order..."
    : method === "cod"
      ? `Place order · ${formatPrice(prices.amountPayable)}`
      : `Pay ${formatPrice(prices.amountPayable)}`;

  return (
    <section className="checkout-page" aria-labelledby="checkout-title">
      <button
        className="text-button"
        type="button"
        onClick={onBack}
        disabled={processing}
      >
        ← Back to bag
      </button>

      <div className="checkout-heading">
        <p className="eyebrow">ONE LAST STEP</p>
        <h1 id="checkout-title">
          Checkout<span className="red-dot">.</span>
        </h1>

        <p className="checkout-intro">
          Review your delivery details and choose a payment method.
        </p>
      </div>

      <div className="demo-notice" role="note">
        <strong>Demo checkout only.</strong> No real payment is made. Do not
        enter real addresses, card numbers, CVVs or UPI IDs. Use the fictional
        examples shown below.
      </div>

      <div className="checkout-layout">
        <div>
          <section className="checkout-section">
            <h2>Delivery address</h2>

            <fieldset>
              <legend>Choose an address</legend>

              <label className="address-option">
                <input
                  type="radio"
                  name="address"
                  value="saved"
                  checked={addressChoice === "saved"}
                  onChange={() => setAddressChoice("saved")}
                  disabled={processing}
                />

                <span>
                  <strong>{SAVED_ADDRESS.name}</strong>
                  <br />
                  {SAVED_ADDRESS.line}
                  <br />
                  {SAVED_ADDRESS.city}, {SAVED_ADDRESS.state}{" "}
                  {SAVED_ADDRESS.pincode}
                </span>
              </label>

              <label className="address-option" style={{ marginTop: "18px" }}>
                <input
                  type="radio"
                  name="address"
                  value="new"
                  checked={addressChoice === "new"}
                  onChange={() => setAddressChoice("new")}
                  disabled={processing}
                />

                <span>Add another fictional address</span>
              </label>
            </fieldset>

            {addressChoice === "new" && (
              <div className="checkout-subsection">
                <p className="checkout-help">
                  These details are for the demo only and are not saved.
                </p>

                <div className="checkout-field">
                  <label htmlFor="address-name">Name</label>
                  <input
                    id="address-name"
                    value={newAddress.name}
                    onChange={(event) =>
                      updateAddress("name", event.target.value)
                    }
                    placeholder="Demo Customer"
                    disabled={processing}
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="address-line">Address</label>
                  <input
                    id="address-line"
                    value={newAddress.line}
                    onChange={(event) =>
                      updateAddress("line", event.target.value)
                    }
                    placeholder="12 Example Street"
                    disabled={processing}
                  />
                </div>

                <div className="checkout-inline-fields">
                  <div className="checkout-field">
                    <label htmlFor="address-city">City</label>
                    <input
                      id="address-city"
                      value={newAddress.city}
                      onChange={(event) =>
                        updateAddress("city", event.target.value)
                      }
                      placeholder="Mumbai"
                      disabled={processing}
                    />
                  </div>

                  <div className="checkout-field">
                    <label htmlFor="address-state">State</label>
                    <input
                      id="address-state"
                      value={newAddress.state}
                      onChange={(event) =>
                        updateAddress("state", event.target.value)
                      }
                      placeholder="Maharashtra"
                      disabled={processing}
                    />
                  </div>
                </div>

                <div className="checkout-field">
                  <label htmlFor="address-pincode">PIN code</label>
                  <input
                    id="address-pincode"
                    value={newAddress.pincode}
                    onChange={(event) =>
                      updateAddress(
                        "pincode",
                        event.target.value.replace(/\D/g, "").slice(0, 6),
                      )
                    }
                    inputMode="numeric"
                    placeholder="400053"
                    disabled={processing}
                  />
                  <small>Enter a six-digit demo PIN code.</small>
                </div>
              </div>
            )}
          </section>

          <section className="checkout-section">
            <h2>Payment method</h2>

            <fieldset disabled={processing}>
              <legend>Choose how to pay</legend>

              <label className="payment-option">
                <input
                  type="radio"
                  name="payment"
                  value="upi"
                  checked={method === "upi"}
                  onChange={() => setMethod("upi")}
                />
                UPI
              </label>

              {method === "upi" && (
                <div className="checkout-subsection">
                  <fieldset>
                    <legend>Choose a demo UPI option</legend>

                    {["Google Pay", "PhonePe", "Paytm"].map((app) => (
                      <label className="payment-option" key={app}>
                        <input
                          type="radio"
                          name="upi-option"
                          value={app}
                          checked={upiChoice === app}
                          onChange={() => setUpiChoice(app)}
                        />
                        {app}
                      </label>
                    ))}

                    <label className="payment-option">
                      <input
                        type="radio"
                        name="upi-option"
                        value="id"
                        checked={upiChoice === "id"}
                        onChange={() => setUpiChoice("id")}
                      />
                      Enter a demo UPI ID
                    </label>
                  </fieldset>

                  {upiChoice === "id" && (
                    <div className="checkout-field">
                      <label htmlFor="upi-id">Demo UPI ID</label>
                      <input
                        id="upi-id"
                        value={upiId}
                        onChange={(event) => setUpiId(event.target.value)}
                        onBlur={() => setUpiTouched(true)}
                        placeholder="demo@upi"
                        autoComplete="off"
                        aria-invalid={
                          upiTouched && !demoUpiValid ? "true" : "false"
                        }
                        aria-describedby="upi-help"
                      />

                      <small id="upi-help">
                        {!upiTouched || demoUpiValid
                          ? "For this simulation, enter demo@upi."
                          : !upiFormatValid
                            ? "Use the format name@provider. For this demo, enter demo@upi."
                            : "Only demo@upi is accepted in this simulation."}
                      </small>
                    </div>
                  )}
                </div>
              )}

              <label className="payment-option">
                <input
                  type="radio"
                  name="payment"
                  value="card"
                  checked={method === "card"}
                  onChange={() => setMethod("card")}
                />
                Debit or credit card
              </label>

              {method === "card" && (
                <div className="checkout-subsection">
                  <p className="checkout-help">
                    Only these demo card numbers work. Do not enter a real card
                    number.
                  </p>

                  <ul className="checkout-help">
                    {DEMO_CARDS.map((card) => (
                      <li key={card.network}>
                        {card.network}: {card.display}
                      </li>
                    ))}
                  </ul>

                  <div className="checkout-field">
                    <label htmlFor="card-number">Demo card number</label>
                    <input
                      id="card-number"
                      value={cardNumber}
                      onChange={(event) =>
                        setCardNumber(formatCardNumber(event.target.value))
                      }
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="4111 1111 1111 1111"
                    />
                    <small>
                      {selectedDemoCard
                        ? `Detected: ${selectedDemoCard.network}`
                        : "Choose one of the listed demo numbers."}
                    </small>
                  </div>

                  <div className="checkout-inline-fields">
                    <div className="checkout-field">
                      <label htmlFor="card-expiry">Expiry, MM/YY</label>
                      <input
                        id="card-expiry"
                        value={cardExpiry}
                        onChange={(event) =>
                          setCardExpiry(formatExpiry(event.target.value))
                        }
                        inputMode="numeric"
                        autoComplete="off"
                        placeholder="MM/YY"
                      />
                      <small>Use a current or future month.</small>
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="card-cvv">Demo CVV</label>
                      <input
                        id="card-cvv"
                        type="password"
                        value={cardCvv}
                        onChange={(event) =>
                          setCardCvv(
                            event.target.value.replace(/\D/g, "").slice(0, 3),
                          )
                        }
                        inputMode="numeric"
                        autoComplete="off"
                        placeholder="123"
                      />
                      <small>Use 123.</small>
                    </div>
                  </div>

                  <div className="checkout-field">
                    <label htmlFor="card-name">Demo name on card</label>
                    <input
                      id="card-name"
                      value={cardName}
                      onChange={(event) => setCardName(event.target.value)}
                      autoComplete="off"
                      placeholder="TEST USER"
                    />
                    <small>Use TEST USER.</small>
                  </div>
                </div>
              )}

              <label className="payment-option">
                <input
                  type="radio"
                  name="payment"
                  value="bank"
                  checked={method === "bank"}
                  onChange={() => setMethod("bank")}
                />
                Net banking
              </label>

              {method === "bank" && (
                <div className="checkout-subsection">
                  <fieldset>
                    <legend>Popular banks</legend>

                    {BANKS.slice(0, 4).map((bankName) => (
                      <label className="payment-option" key={bankName}>
                        <input
                          type="radio"
                          name="popular-bank"
                          value={bankName}
                          checked={bank === bankName}
                          onChange={() => setBank(bankName)}
                        />
                        {bankName}
                      </label>
                    ))}
                  </fieldset>
                  <div className="checkout-field">
                    <label htmlFor="bank">Choose a demo bank</label>
                    <select
                      id="bank"
                      value={bank}
                      onChange={(event) => setBank(event.target.value)}
                    >
                      <option value="">Select a bank</option>
                      {BANKS.map((bankName) => (
                        <option key={bankName} value={bankName}>
                          {bankName}
                        </option>
                      ))}
                    </select>
                    <small>No bank connection or login will occur.</small>
                  </div>
                </div>
              )}

              <label
                className={`payment-option ${
                  codAvailable ? "" : "payment-option-disabled"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={method === "cod" && codAvailable}
                  onChange={() => setMethod("cod")}
                  disabled={!codAvailable}
                />
                Cash on delivery
              </label>

              {!codAvailable && (
                <p className="checkout-help">
                  Cash on delivery is available only for orders under ₹5,000.
                </p>
              )}
            </fieldset>
          </section>
        </div>

        <aside className="checkout-summary" aria-labelledby="checkout-summary">
          <h2 id="checkout-summary">Order summary</h2>

          {items.map((item) => (
            <div
              className="checkout-summary-item"
              key={`${item.productId}-${item.variant}`}
            >
              <span>
                {item.product.name} · {item.variant} × {item.quantity}
              </span>
              <strong>{formatPrice(item.product.price * item.quantity)}</strong>
            </div>
          ))}

          <div className="summary-row">
            <span>Coupon discount</span>
            <span>− {formatPrice(prices.couponDiscount)}</span>
          </div>

          <div className="summary-row">
            <span>Delivery</span>
            <span>
              {prices.deliveryFee === 0
                ? "FREE"
                : formatPrice(prices.deliveryFee)}
            </span>
          </div>

          <div className="summary-row summary-total">
            <span>Amount payable</span>
            <span>{formatPrice(prices.amountPayable)}</span>
          </div>

          <p className="checkout-help">
            This is a simulation. No payment will be collected.
          </p>

          <div className="checkout-desktop-pay">
            <button
              className="pay-button"
              type="button"
              onClick={handlePay}
              disabled={!canPay}
            >
              {payLabel}
            </button>
          </div>
        </aside>
      </div>

      <div className="checkout-mobile-pay">
        <button
          className="pay-button"
          type="button"
          onClick={handlePay}
          disabled={!canPay}
        >
          {payLabel}
        </button>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {processing ? "Processing your demo order." : ""}
      </p>
    </section>
  );
}

export default Checkout;
