
const mongoose = require("mongoose");

const playerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    teamName: {
      type: String,
      required: true,
      trim: true
    },

    role: {
      type: String,
      enum: [
        "batsman",
        "bowler",
        "all-rounder",
        "wicket-keeper"
      ],
      default: "batsman"
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Player", playerSchema);
