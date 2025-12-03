const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");

// /admin/users (GET)
router.get("/users", adminController.listUsers);

// /admin/users/:id/delete (POST)
router.post("/users/:id/delete", adminController.deleteUser);

module.exports = router;
