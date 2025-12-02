const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/plantController");

// Mongo routes
router.post("/save", ctrl.savePlant);
router.get("/saved", ctrl.getSaved);
router.delete("/:id", ctrl.deletePlant);

// Region
router.get("/region", ctrl.regionPlants);

// Export MAIN router + search function
module.exports = {
  router,
  searchPlantsAPI: ctrl.searchPlantsAPI
};
