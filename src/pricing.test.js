import test from "node:test";
import assert from "node:assert/strict";

import {
  calculatePrices,
  getCouponDiscount,
  getCouponStatus,
} from "./pricing.js";

// Helper for creating a bag item with the structure
// expected by calculatePrices.
function makeItem(price, mrp, quantity = 1) {
  return {
    product: { price, mrp },
    quantity,
  };
}

// These test coupons use a distant expiry date so the tests
// don't depend on the demo coupons remaining valid.
const flatCoupon = {
  code: "TEST100",
  type: "flat",
  value: 100,
  minOrder: 799,
  expiresOn: "2099-12-31",
};

const percentageCoupon = {
  code: "TEST15",
  type: "percentage",
  value: 15,
  maxDiscount: 300,
  minOrder: 999,
  expiresOn: "2099-12-31",
};

test("one ₹799 item has a ₹49 delivery fee", () => {
  const result = calculatePrices([makeItem(799, 1199)]);

  assert.equal(result.totalMrp, 1199);
  assert.equal(result.productDiscount, 400);
  assert.equal(result.couponDiscount, 0);
  assert.equal(result.deliveryFee, 49);
  assert.equal(result.amountPayable, 848);
});

test("delivery is charged at ₹999 and free at ₹1,000", () => {
  const at999 = calculatePrices([makeItem(999, 999)]);
  const at1000 = calculatePrices([makeItem(1000, 1000)]);

  assert.equal(at999.deliveryFee, 49);
  assert.equal(at999.amountPayable, 1048);
  assert.equal(at999.amountForFreeDelivery, 1);

  assert.equal(at1000.deliveryFee, 0);
  assert.equal(at1000.amountPayable, 1000);
  assert.equal(at1000.amountForFreeDelivery, 0);
});

test("a flat coupon reduces the subtotal, not delivery", () => {
  const result = calculatePrices([makeItem(799, 1199)], flatCoupon);

  assert.equal(result.couponDiscount, 100);
  assert.equal(result.deliveryFee, 49);
  assert.equal(result.amountPayable, 748);
});

test("percentage discounts are rounded to the nearest rupee", () => {
  const result = calculatePrices([makeItem(799, 1199, 2)], percentageCoupon);

  // 15% of ₹1,598 is ₹239.70, rounded to ₹240.
  assert.equal(result.couponDiscount, 240);
  assert.equal(result.deliveryFee, 0);
  assert.equal(result.amountPayable, 1358);
});

test("percentage discounts respect their maximum", () => {
  const discount = getCouponDiscount(percentageCoupon, 3000);

  // 15% of ₹3,000 is ₹450, but the coupon is capped at ₹300.
  assert.equal(discount, 300);
});

test("an order below the coupon minimum is ineligible", () => {
  const status = getCouponStatus(percentageCoupon, 799);
  const discount = getCouponDiscount(percentageCoupon, 799);

  assert.equal(status.eligible, false);
  assert.equal(discount, 0);
});

test("an expired coupon is ineligible", () => {
  const expiredCoupon = {
    ...flatCoupon,
    expiresOn: "2020-01-01",
  };

  const status = getCouponStatus(
    expiredCoupon,
    1000,
    new Date("2021-01-01T12:00:00"),
  );

  assert.equal(status.eligible, false);
  assert.equal(status.reason, "This coupon has expired.");
});

test("an empty bag has no delivery fee or amount payable", () => {
  const result = calculatePrices([]);

  assert.equal(result.deliveryFee, 0);
  assert.equal(result.amountPayable, 0);
});
