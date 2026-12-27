
const express = require("express");
const router = express.Router();

const {
  createPlayer,
  getAllPlayers
} = require("../controllers/playerController");

const {
  protect,
  adminOnly
} = require("../middleware/authMiddleware");

// Admin can add players
router.post("/", protect, adminOnly, createPlayer);

// Public users can view players
router.get("/", getAllPlayers);

module.exports = router;
