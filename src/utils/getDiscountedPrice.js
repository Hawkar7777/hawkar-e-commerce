// src/utils/getDiscountedPrice.js
export function getDiscountedPrice(product) {
  if (!product)
    return { finalPrice: 0, hasDiscount: false, discountPercent: 0 };

  const now = new Date();
  const isActive =
    product.discount_percent &&
    product.discount_start &&
    product.discount_end &&
    new Date(product.discount_start) <= now &&
    new Date(product.discount_end) >= now;

  if (isActive) {
    const discount = (product.price * product.discount_percent) / 100;
    return {
      finalPrice: (product.price - discount).toFixed(2),
      hasDiscount: true,
      originalPrice: product.price.toFixed(2),
      discountPercent: product.discount_percent,
    };
  }

  return {
    finalPrice: product.price.toFixed(2),
    hasDiscount: false,
    discountPercent: 0,
  };
}
