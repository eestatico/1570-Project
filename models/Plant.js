const mongoose = require("mongoose");

const PlantSchema = new mongoose.Schema({
  name: String,
  scientific_name: String,
  light: String,
  water: String,
  growth: String,
}, { timestamps: true });

module.exports = mongoose.model("Plant", PlantSchema);
