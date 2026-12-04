const products = require("../models/productModel");

exports.apiProducts = (req, res) => res.json(products);

exports.home = (req, res) => {
  res.render("home", { title: "Trang chủ", products });
};

exports.products = (req, res) => {
  res.render("products", { title: "Bộ sưu tập", products });
};

exports.detail = (req, res) => {
  const product = products.find(item => item.id === Number(req.params.id));
  if (!product) return res.status(404).render("404", { title: "Không tìm thấy sản phẩm" });
  const related = products.filter(item => item.category === product.category && item.id !== product.id).slice(0, 3);
  res.render("detail", { title: product.name, product, related });
};

exports.cart = (req, res) => res.render("cart", { title: "Giỏ hàng" });
exports.checkout = (req, res) => res.render("checkout", { title: "Thanh toán" });
exports.success = (req, res) => res.render("success", { title: "Đặt hàng thành công" });
