const express = require("express");
const router = express.Router();
const shop = require("../controllers/shopController");
const products = require("../models/productModel");
const { applyCurrentSale } = require("../services/christmasSaleService");

router.get("/api/products", require("../controllers/shopController").apiProducts);
router.get("/api/sale-status", shop.apiSaleStatus);
router.get("/", shop.home);
router.get("/products", shop.products);
router.get("/product/:id", shop.detail);
router.get("/cart", shop.cart);
router.get("/checkout", shop.checkout);
router.get("/success", shop.success);

router.post("/api/checkout", (req, res) => {
  const cartItems = Array.isArray(req.body.items) ? req.body.items : [];
  if (!cartItems.length) {
    return res.status(400).json({ error: "Giỏ hàng đang trống" });
  }

  const validatedItems = [];
  for (const item of cartItems) {
    const product = products.find(entry => entry.id === Number(item.id));
    if (!product) continue;

    const displayProduct = applyCurrentSale(product);
    const quantity = Math.max(1, Math.min(99, Number(item.quantity) || 1));
    validatedItems.push({
      id: product.id,
      name: product.name,
      image: displayProduct.colorImages?.[item.color || product.color] || product.image,
      color: item.color || product.color,
      quantity,
      price: displayProduct.price,
      regularPrice: displayProduct.regularPrice,
      isSaleActive: displayProduct.isSaleActive
    });
  }

  if (!validatedItems.length) {
    return res.status(400).json({ error: "Không có sản phẩm hợp lệ" });
  }

  const subtotal = validatedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return res.json({ items: validatedItems, subtotal, total: subtotal });
});

module.exports = router;
