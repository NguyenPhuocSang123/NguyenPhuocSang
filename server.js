require("dotenv").config();

const path = require("path");
const express = require("express");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const methodOverride = require("method-override");
const expressLayouts = require("express-ejs-layouts");
const morgan = require("morgan");

const connectDatabase = require("./src/config/db");
const { attachCurrentUser } = require("./src/middlewares/auth");
const ensureDefaultAdmin = require("./src/seed/admin");

const authRoutes = require("./src/routes/auth.routes");
const dashboardRoutes = require("./src/routes/dashboard.routes");
const productRoutes = require("./src/routes/product.routes");
const productApiRoutes = require("./src/routes/product.api.routes");
const userRoutes = require("./src/routes/user.routes");
const importRoutes = require("./src/routes/import.routes");
const exportRoutes = require("./src/routes/export.routes");
const reportRoutes = require("./src/routes/report.routes");

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/warehouse_management";
const SESSION_SECRET = process.env.SESSION_SECRET || "warehouse-secret";

async function bootstrap() {
  await connectDatabase(MONGODB_URI);
  await ensureDefaultAdmin();

  app.set("view engine", "ejs");
  app.set("views", path.join(__dirname, "src/views"));
  app.use(expressLayouts);
  app.set("layout", "layouts/main");

  app.use(morgan("dev"));
  app.use(express.urlencoded({ extended: true }));
  app.use(express.json());
  app.use(methodOverride("_method"));
  app.use(express.static(path.join(__dirname, "public")));
  app.use(
    session({
      secret: SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      store: MongoStore.create({ mongoUrl: MONGODB_URI }),
    })
  );

  app.use(attachCurrentUser);

  app.use((req, res, next) => {
    res.locals.currentUser = req.currentUser || null;
    res.locals.currentPath = req.path;
    res.locals.successMessage = req.session.successMessage || null;
    res.locals.errorMessage = req.session.errorMessage || null;
    delete req.session.successMessage;
    delete req.session.errorMessage;
    next();
  });

  app.use(authRoutes);
  app.use("/dashboard", dashboardRoutes);
  app.use("/products", productRoutes);
  app.use("/api/products", productApiRoutes);
  app.use("/users", userRoutes);
  app.use("/imports", importRoutes);
  app.use("/exports", exportRoutes);
  app.use("/reports", reportRoutes);

  app.use((req, res) => {
    res.status(404).render("errors/404", { title: "Khong tim thay trang" });
  });

  app.use((error, req, res, next) => {
    console.error(error);
    res.status(500).render("errors/500", {
      title: "Loi he thong",
      error,
    });
  });

  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

bootstrap().catch((error) => {
  console.error("Failed to start application", error);
  process.exit(1);
});
