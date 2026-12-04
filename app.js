const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use("/", require("./routes/shopRoutes"));

app.use((req, res) => {
  res.status(404).render("404", { title: "Không tìm thấy trang" });
});

app.listen(PORT, () => {
  console.log("AQUORA STORE đang chạy tại http://localhost:" + PORT);
});
