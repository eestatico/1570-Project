// routes/homeRoutes.js
// NOTE: This file is currently not used.
// All main pages are handled in routes/mainRoutes.js

const router = require("express").Router();
const home = require("../controllers/homeController");

// Example legacy route (not mounted in server.js)
router.get("/legacy-home", home.getHome);

module.exports = router;
