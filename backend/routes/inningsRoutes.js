const express = require("express");
const router = express.Router();

const {
  createInnings,
  setCurrentPlayers,
  getMatchInnings
} = require("../controllers/inningsController");

const {
  protect,
  adminOnly
} = require("../middleware/authMiddleware");

// Create innings
router.post("/:matchId", protect, adminOnly, createInnings);

// Get match innings
router.get("/:matchId", getMatchInnings);

// Select current players
router.put(
  "/:matchId/:inningsNumber/players",
  protect,
  adminOnly,
  setCurrentPlayers
);

module.exports = router;