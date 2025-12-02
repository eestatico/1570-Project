// controllers/homeController.js

// Root --- Always show index (login) page
exports.getIndex = (req, res) => {
  res.render("index", { title: "Grow A Garden — Login" });
};

// Home page --- requires login
exports.getHome = (req, res) => {
  if (!req.session.user) return res.redirect("/");
  res.render("home", { title: "Grow A Garden — Home" });
};

// Profile page --- requires login
exports.getProfile = (req, res) => {
  if (!req.session.user) return res.redirect("/");
  res.render("profile", { title: "Your Profile" });
};

/* =====================================
   NEW: Plant Feature Views
===================================== */

exports.getLookup = (req, res) => {
  if (!req.session.user) return res.redirect("/");
  res.render("lookup", { title: "Plant Lookup" });
};

exports.getIdeas = (req, res) => {
  if (!req.session.user) return res.redirect("/");
  res.render("ideas", { title: "Garden Ideas" });
};

exports.getSaved = (req, res) => {
  if (!req.session.user) return res.redirect("/");
  res.render("saved", { title: "Saved Plants" });
};


