const START_TIME = "2026-12-05T00:00:00+07:00";
const END_TIME = "2026-12-12T23:59:59+07:00";

const startTimestamp = Date.parse(START_TIME);
const endTimestamp = Date.parse(END_TIME);

const getSaleStatus = (now = Date.now()) => {
  const timestamp = typeof now === "number" ? now : Date.parse(now);
  return {
    isActive: timestamp >= startTimestamp && timestamp <= endTimestamp,
    isBeforeStart: timestamp < startTimestamp,
    isAfterEnd: timestamp > endTimestamp,
    startTimestamp,
    endTimestamp
  };
};

const applyCurrentSale = (product, now = Date.now()) => {
  const regularPrice = Number(product.price);
  const salePrice = Number(product.salePrice);
  const status = getSaleStatus(now);
  const isSaleProduct = Number.isFinite(salePrice) && salePrice > 0;
  const isActive = status.isActive && isSaleProduct;

  return {
    ...product,
    regularPrice,
    price: isActive ? salePrice : regularPrice,
    oldPrice: isActive ? regularPrice : regularPrice,
    isSaleActive: isActive,
    discountPercent: isActive
      ? Math.round((1 - salePrice / regularPrice) * 100)
      : 0
  };
};

module.exports = {
  START_TIME,
  END_TIME,
  startTimestamp,
  endTimestamp,
  getSaleStatus,
  applyCurrentSale
};
