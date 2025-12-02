// server.js
const express = require("express");
const path = require("path");
const session = require("express-session");
const MongoStore = require("connect-mongo");
require("dotenv").config();

// DB connection
require("./config/db")();

// Controllers
const plantController = require("./controllers/plantController");

// Route files
// NOTE: We are ONLY using mainRoutes for "/" paths to avoid conflicts.
const mainRoutes = require("./routes/mainRoutes");
const authRoutes = require("./routes/authRoutes");
const plantRoutes = require("./routes/plantRoutes"); // exports { router, searchPlantsAPI }
const userRoutes = require("./routes/userRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

/* ===================================================================
    SESSION
==================================================================== */
app.use(
  session({
    secret: process.env.SESSION_SECRET || "secret123",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI,
    }),
    cookie: {
      maxAge: 1000 * 60 * 60 * 24, // 1 day
    },
  })
);

// current user global
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  next();
});

/* ===================================================================
    BASICS
==================================================================== */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// static
app.use(express.static("public"));
app.use("/images", express.static(path.join(__dirname, "public/images")));

/* ===================================================================
    VIEW ENGINE
==================================================================== */
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

/* ===================================================================
    AUTH GUARDS
==================================================================== */
function requireAuth(req, res, next) {
  if (!req.session.user) return res.redirect("/");
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session.user || req.session.user.role !== "admin") {
    return res.status(403).send("Forbidden");
  }
  next();
}

/* ===================================================================
    ROUTES
==================================================================== */

// 1) All public main + home pages (landing, home, profile, lookup, ideas, saved, region, featured, signup view)
app.use("/", mainRoutes);

// 2) Authentication routes (POST /login, POST /signup, GET /logout)
app.use("/", authRoutes);

// 3) Direct Trefle API call for instant lookup (AJAX POST from lookup page)
app.post("/api/trefle/search", plantController.searchPlantsAPI);

// 4) Plant data operations
//    - Save plant
//    - View saved plants
//    - Delete plant
//    - Region lookup
app.use("/plants", requireAuth, plantRoutes.router);

// 5) User resource operations
app.use("/users", requireAuth, userRoutes);

// 6) Admin dashboard routes
app.use("/admin", requireAdmin, adminRoutes);

/* ===================================================================
    ERRORS
==================================================================== */

// 404 — MUST BE LAST ROUTE
app.use((req, res) => {
  res.status(404).send("Page not found");
});

// final fallback
app.use((err, req, res, next) => {
  console.error("🔥 SERVER ERROR:", err);
  return res.status(500).send("Internal server error");
});

/* ===================================================================
    START
==================================================================== */
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🌿 Grow-A-Garden running at http://localhost:${PORT}`);
  console.log("Trefle API Key =", process.env.TREFLE_API_KEY);
});
