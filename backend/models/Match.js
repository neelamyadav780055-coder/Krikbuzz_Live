
const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema(
  {
    teamA: {
      type: String,
      required: true
    },

    teamB: {
      type: String,
      required: true
    },

    // Team A squad
    teamAPlayers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Player"
      }
    ],

    // Team B squad
    teamBPlayers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Player"
      }
    ],

    status: {
      type: String,
      enum: ["upcoming", "live", "completed"],
      default: "upcoming"
    },

    totalOvers: {
      type: Number,
      default: 20
    },

    currentInnings: {
      type: Number,
      default: 1
    },

    runs: {
      type: Number,
      default: 0
    },

    wickets: {
      type: Number,
      default: 0
    },

    legalBalls: {
      type: Number,
      default: 0
    },

    nextSeq: {
      type: Number,
      default: 1
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Match", matchSchema);
