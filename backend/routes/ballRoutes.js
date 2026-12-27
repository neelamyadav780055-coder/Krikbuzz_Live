const express = require("express");
const router = express.Router();

const {
  addBall,
  getMatchBalls
} = require("../controllers/ballController");

const {
  protect,
  adminOnly
} = require("../middleware/authMiddleware");

// Admin adds a ball
router.post("/:matchId", protect, adminOnly, addBall);

// Public users can see ball history
router.get("/:matchId", getMatchBalls);

module.exports = router;