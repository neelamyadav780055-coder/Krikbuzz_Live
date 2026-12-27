
const express = require("express");
const router = express.Router();

const {
  createMatch,
  getAllMatches,
  getMatchById,
  updateMatchStatus,
  assignSquad
} = require("../controllers/matchController");

const {
  protect,
  adminOnly
} = require("../middleware/authMiddleware");

// Admin only: Create match
router.post("/", protect, adminOnly, createMatch);

// Public: Get all matches
router.get("/", getAllMatches);

// Public: Get match by ID
router.get("/:id", getMatchById);

// Admin only: Assign squad
router.put("/:id/squad", protect, adminOnly, assignSquad);

// Admin only: Update match status
router.patch("/:id/status", protect, adminOnly, updateMatchStatus);

module.exports = router;
