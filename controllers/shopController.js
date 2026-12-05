const products = require("../models/productModel");
const { applyCurrentSale, getSaleStatus } = require("../services/christmasSaleService");

const getDisplayProducts = (now = Date.now()) => products.map(product => applyCurrentSale(product, now));

exports.apiProducts = (req, res) => {
  const displayProducts = getDisplayProducts();
  res.json(displayProducts);
};

exports.apiSaleStatus = (req, res) => res.json(getSaleStatus());

exports.home = (req, res) => {
  res.render("home", { title: "Trang chủ", products: getDisplayProducts(), saleStatus: getSaleStatus() });
};

exports.products = (req, res) => {
  res.render("products", { title: "Bộ sưu tập", products: getDisplayProducts(), saleStatus: getSaleStatus() });
};

exports.detail = (req, res) => {
  const product = products.find(item => item.id === Number(req.params.id));
  if (!product) return res.status(404).render("404", { title: "Không tìm thấy sản phẩm" });
  const displayProduct = applyCurrentSale(product);
  const related = getDisplayProducts().filter(item => item.category === product.category && item.id !== product.id).slice(0, 3);
  res.render("detail", { title: product.name, product: displayProduct, related });
};

exports.cart = (req, res) => res.render("cart", { title: "Giỏ hàng" });
exports.checkout = (req, res) => res.render("checkout", { title: "Thanh toán" });
exports.success = (req, res) => res.render("success", { title: "Đặt hàng thành công" });
