
const mongoose = require("mongoose");

const ballSchema = new mongoose.Schema(
  {
    matchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Match",
      required: true
    },

    seq: {
      type: Number,
      required: true
    },

    innings: {
      type: Number,
      default: 1
    },

    striker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player"
    },

    nonStriker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player"
    },

    bowler: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player"
    },

    runs: {
      type: Number,
      default: 0,
      min: 0
    },

    extras: {
      type: Number,
      default: 0,
      min: 0
    },

    extraType: {
      type: String,
      enum: ["none", "wide", "noBall", "bye", "legBye"],
      default: "none"
    },

    wickets: {
      type: Number,
      default: 0,
      min: 0,
      max: 1
    },

    dismissalType: {
      type: String,
      enum: [
        "bowled",
        "caught",
        "lbw",
        "runOut",
        "stumped",
        "hitWicket",
        "retiredHurt",
        "other"
      ],
      default: null
    },

    dismissedPlayer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
      default: null
    },

    isLegal: {
      type: Boolean,
      default: true
    },

    commentary: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

ballSchema.index(
  { matchId: 1, innings: 1, seq: 1 },
  { unique: true }
);

module.exports = mongoose.model("Ball", ballSchema);
