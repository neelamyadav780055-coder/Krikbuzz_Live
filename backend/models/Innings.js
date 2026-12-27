
const mongoose = require("mongoose");

const inningsSchema = new mongoose.Schema(
  {
    matchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Match",
      required: true
    },

    inningsNumber: {
      type: Number,
      required: true,
      enum: [1, 2]
    },

    battingTeam: {
      type: String,
      required: true
    },

    bowlingTeam: {
      type: String,
      required: true
    },


    striker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
      default: null
    },

    nonStriker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
      default: null
    },

    bowler: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
      default: null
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

    extras: {
      wide: { type: Number, default: 0 },
      noBall: { type: Number, default: 0 },
      bye: { type: Number, default: 0 },
      legBye: { type: Number, default: 0 }
    },

    status: {
      type: String,
      enum: ["not-started", "in-progress", "completed"],
      default: "not-started"
    }
  },
  { timestamps: true }
);

inningsSchema.index(
  { matchId: 1, inningsNumber: 1 },
  { unique: true }
);

module.exports = mongoose.model("Innings", inningsSchema);
