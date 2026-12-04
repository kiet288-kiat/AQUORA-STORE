const express = require("express");
const router = express.Router();
const shop = require("../controllers/shopController");

router.get("/api/products", require("../controllers/shopController").apiProducts);
router.get("/", shop.home);
router.get("/products", shop.products);
router.get("/product/:id", shop.detail);
router.get("/cart", shop.cart);
router.get("/checkout", shop.checkout);
router.get("/success", shop.success);

module.exports = router;
