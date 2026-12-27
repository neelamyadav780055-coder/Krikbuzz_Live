
const Player = require("../models/Player");

// Create a new player
const createPlayer = async (req, res) => {
  try {
    const { name, teamName, role } = req.body;

    if (!name || !teamName) {
      return res.status(400).json({
        message: "Player name and team name are required"
      });
    }

    const player = await Player.create({
      name,
      teamName,
      role: role || "batsman"
    });

    res.status(201).json({
      message: "Player created successfully",
      player
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to create player",
      error: error.message
    });
  }
};

// Get all players
const getAllPlayers = async (req, res) => {
  try {
    const players = await Player.find().sort({ name: 1 });

    res.status(200).json({
      count: players.length,
      players
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch players",
      error: error.message
    });
  }
};

module.exports = {
  createPlayer,
  getAllPlayers
};
