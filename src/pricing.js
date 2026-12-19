export const coupons = [
  {
    code: "SAVE100",
    title: "₹100 off your order",
    description: "Get ₹100 off when your subtotal is at least ₹799.",
    minOrder: 799,
    expiresOn: "2027-12-31",
    type: "flat",
    value: 100,
  },
  {
    code: "TAKE200",
    title: "₹200 off your order",
    description: "Get ₹200 off when your subtotal is at least ₹1,499.",
    minOrder: 1499,
    expiresOn: "2027-12-31",
    type: "flat",
    value: 200,
  },
  {
    code: "WELCOME15",
    title: "15% off, up to ₹300",
    description: "Save 15% on orders of ₹999 or more, up to ₹300.",
    minOrder: 999,
    expiresOn: "2027-12-31",
    type: "percentage",
    value: 15,
    maxDiscount: 300,
  },
  {
    code: "EXTRA10",
    title: "10% off, up to ₹150",
    description: "Save 10% on orders of ₹599 or more, up to ₹150.",
    minOrder: 599,
    expiresOn: "2027-12-31",
    type: "percentage",
    value: 10,
    maxDiscount: 150,
  },
  {
    code: "BIGSAVE",
    title: "₹400 off your order",
    description: "Get ₹400 off when your subtotal is at least ₹2,999.",
    minOrder: 2999,
    expiresOn: "2027-12-31",
    type: "flat",
    value: 400,
  },
];

export function formatPrice(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function isCouponExpired(coupon, now = new Date()) {
  // The coupon remains valid until the end of its expiry date.
  const expiry = new Date(`${coupon.expiresOn}T23:59:59.999`);

  return now > expiry;
}

export function getCouponStatus(coupon, subtotal, now = new Date()) {
  if (isCouponExpired(coupon, now)) {
    return {
      eligible: false,
      reason: "This coupon has expired.",
    };
  }

  if (subtotal < coupon.minOrder) {
    return {
      eligible: false,
      reason: `Add ${formatPrice(coupon.minOrder - subtotal)} more to unlock.`,
    };
  }

  return {
    eligible: true,
    reason: "",
  };
}

export function getCouponDiscount(coupon, subtotal, now = new Date()) {
  if (!coupon || !getCouponStatus(coupon, subtotal, now).eligible) {
    return 0;
  }

  let discount;

  if (coupon.type === "percentage") {
    const percentageDiscount = Math.round((subtotal * coupon.value) / 100);

    discount = Math.min(percentageDiscount, coupon.maxDiscount);
  } else {
    discount = coupon.value;
  }

  // A discount can never make the product subtotal negative.
  return Math.min(discount, subtotal);
}

export function calculatePrices(items, coupon = null) {
  const totalMrp = items.reduce(
    (total, item) => total + item.product.mrp * item.quantity,
    0,
  );

  const subtotal = items.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0,
  );

  const productDiscount = totalMrp - subtotal;
  const couponDiscount = getCouponDiscount(coupon, subtotal);

  // There is no delivery charge for an empty bag.
  const deliveryFee = items.length === 0 || subtotal > 999 ? 0 : 49;

  const amountPayable = subtotal - couponDiscount + deliveryFee;

  return {
    totalMrp,
    subtotal,
    productDiscount,
    couponDiscount,
    deliveryFee,
    amountPayable,
    amountForFreeDelivery: Math.max(0, 1000 - subtotal),
  };
}
