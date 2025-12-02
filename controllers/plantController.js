// controllers/plantController.js
require("dotenv").config();
const axios = require("axios");
const Plant = require("../models/Plant");

const TREFLE_BASE = "https://trefle.io/api/v1";

/**
 * Normalize a Trefle plant into the shape your UI expects
 */
function cleanPlant(p) {
  return {
    id: p.id,
    name: p.common_name || "Unknown name",
    scientific_name: p.scientific_name || "",
    family: p.family || "",
    image: p.image_url || null,

    // NOTE: basic /plants/search does NOT include these fields on free plan.
    // We just expose placeholders for your UI.
    light: p.light || "Unknown",
    water: p.atmospheric_humidity || "Unknown",
    growth: p.growth_rate || "Unknown",

    zone_min: p.hardiness?.min || null,
    zone_max: p.hardiness?.max || null,

    raw: p,
  };
}

// --------------------------------------------------
// SEARCH — Trefle
// POST /api/trefle/search   { q: "rose" }
// --------------------------------------------------
exports.searchPlantsAPI = async (req, res) => {
  try {
    const { q } = req.body;
    if (!q) return res.json([]);

    const token = process.env.TREFLE_API_KEY;
    if (!token) {
      console.error("❌ TREFLE_API_KEY is missing from .env");
      return res.status(500).json({ error: "Trefle API key missing" });
    }

    const url = `${TREFLE_BASE}/plants/search?token=${token}&q=${encodeURIComponent(
      q
    )}`;
    console.log("\n🌱 Trefle search:");
    console.log("Query:", q);
    console.log("URL:", url);

    const { data } = await axios.get(url);

    console.log("Raw Trefle payload keys:", Object.keys(data || {}));

    if (!data?.data) {
      console.log("⚠️ Trefle returned no .data array:", data);
      return res.json([]);
    }

    console.log("✅ Trefle results count:", data.data.length);

    const cleaned = data.data.map(cleanPlant);
    return res.json(cleaned);
  } catch (err) {
    console.error("\n===== TREFLE SEARCH ERROR =====");
    console.error("Message:", err.message);
    console.error("Status:", err.response?.status);
    console.error("Body:", err.response?.data);
    console.error("================================\n");
    return res.status(500).json({ error: "Search failed" });
  }
};

// --------------------------------------------------
// SAVE to Mongo
// --------------------------------------------------
exports.savePlant = async (req, res) => {
  try {
    const saved = await Plant.create(req.body);
    res.json(saved);
  } catch (err) {
    console.error("Save error:", err);
    res.status(500).json({ error: "Save failed" });
  }
};

// --------------------------------------------------
// GET saved
// --------------------------------------------------
exports.getSaved = async (req, res) => {
  try {
    const list = await Plant.find();
    res.json(list);
  } catch (err) {
    console.error("Fetch saved error:", err);
    res.status(500).json({ error: "Could not fetch saved" });
  }
};

// --------------------------------------------------
// DELETE
// --------------------------------------------------
exports.deletePlant = async (req, res) => {
  try {
    await Plant.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ error: "Delete failed" });
  }
};

// --------------------------------------------------
// REGION — placeholder using hardiness data if present
// GET /plants/region?lat=..&lon=..
// --------------------------------------------------
exports.regionPlants = async (req, res) => {
  try {
    const { lat, lon } = req.query;
    if (!lat || !lon) return res.json([]);

    const token = process.env.TREFLE_API_KEY;
    if (!token) {
      console.error("❌ TREFLE_API_KEY is missing from .env");
      return res.status(500).json([]);
    }

    // Simple page of plants; in a real app you’d use geocoded zone
    const url = `${TREFLE_BASE}/plants?token=${token}`;
    console.log("🌍 Trefle region URL:", url);

    const { data } = await axios.get(url);
    if (!data?.data) return res.json([]);

    const filtered = data.data
      .map(cleanPlant)
      // placeholder: show anything with a min zone <= 7
      .filter((p) => p.zone_min && p.zone_min <= 7);

    res.json(filtered);
  } catch (err) {
    console.error("\n===== REGION ERROR =====");
    console.error("Message:", err.message);
    console.error("Status:", err.response?.status);
    console.error("Body:", err.response?.data);
    console.error("================================\n");
    return res.status(500).json([]);
  }
};
