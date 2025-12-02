// routes/mainRoutes.js
const router = require("express").Router();
const home = require("../controllers/homeController");

// Landing / login page (index.ejs)
router.get("/", home.getIndex);

// Main logged-in home page (home.ejs)
router.get("/home", home.getHome);

// Profile (profile.ejs or via controller)
router.get("/profile", home.getProfile);

// Feature pages via controller
router.get("/lookup", home.getLookup);
router.get("/ideas", home.getIdeas);
router.get("/saved", home.getSaved);




// Signup page (the Create Account — Grow A Garden page you pasted)
router.get("/signup", (req, res) => {
  res.render("signup");
});

module.exports = router;
