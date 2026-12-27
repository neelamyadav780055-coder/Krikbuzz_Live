const Match = require("../models/Match");
const Player = require("../models/Player");
const { getIO } = require("../sockets/socket");

// Create a new match
const createMatch = async (req, res) => {
  try {
    const { teamA, teamB, totalOvers } = req.body;

    if (!teamA || !teamB) {
      return res.status(400).json({
        message: "Both team names are required"
      });
    }

    if (teamA.trim().toLowerCase() === teamB.trim().toLowerCase()) {
      return res.status(400).json({
        message: "Both teams must be different"
      });
    }

    const overs = Number(totalOvers || 20);

    if (!Number.isInteger(overs) || overs < 1 || overs > 50) {
      return res.status(400).json({
        message: "Total overs must be between 1 and 50"
      });
    }

    const match = await Match.create({
      teamA: teamA.trim(),
      teamB: teamB.trim(),
      totalOvers: overs
    });

    res.status(201).json({
      message: "Match created successfully",
      match
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to create match",
      error: error.message
    });
  }
};

// Get all matches
const getAllMatches = async (req, res) => {
  try {
    const matches = await Match.find().sort({ createdAt: -1 });

    res.status(200).json({
      count: matches.length,
      matches
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch matches",
      error: error.message
    });
  }
};

// Get one match by ID
const getMatchById = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);

    if (!match) {
      return res.status(404).json({
        message: "Match not found"
      });
    }

    res.status(200).json({ match });

  } catch (error) {
    res.status(400).json({
      message: "Invalid match ID",
      error: error.message
    });
  }
};

// Update match status
const updateMatchStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = ["upcoming", "live", "completed"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid match status"
      });
    }

    const match = await Match.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!match) {
      return res.status(404).json({
        message: "Match not found"
      });
    }

    try {
      getIO().to(`match_${match._id}`).emit("matchStatus", match);
    } catch (error) {
      // API remains usable when Socket.IO has not been initialized.
    }

    res.status(200).json({
      message: "Match status updated successfully",
      match
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to update match status",
      error: error.message
    });
  }
};



const assignSquad = async (req, res) => {
  try {
    const { id } = req.params;
    const { teamAPlayers, teamBPlayers } = req.body;

    if (
      !Array.isArray(teamAPlayers) ||
      !Array.isArray(teamBPlayers) ||
      teamAPlayers.length === 0 ||
      teamBPlayers.length === 0
    ) {
      return res.status(400).json({
        message: "Both teams must have players"
      });
    }

    const match = await Match.findById(id);

    if (!match) {
      return res.status(404).json({
        message: "Match not found"
      });
    }

    if (match.status !== "upcoming") {
      return res.status(400).json({
        message: "Squad can only be assigned before the match starts"
      });
    }

    const allIds = [...teamAPlayers, ...teamBPlayers];

    if (
      allIds.some(id => !/^[0-9a-fA-F]{24}$/.test(id)) ||
      new Set(allIds).size !== allIds.length
    ) {
      return res.status(400).json({
        message: "Invalid or duplicate player IDs"
      });
    }

    const players = await Player.find({
      _id: { $in: allIds },
      isActive: true
    });

    if (players.length !== allIds.length) {
      return res.status(400).json({
        message: "One or more players do not exist or are inactive"
      });
    }

    const teamA = players.filter(p =>
      teamAPlayers.includes(p._id.toString())
    );

    const teamB = players.filter(p =>
      teamBPlayers.includes(p._id.toString())
    );

    if (
      teamA.some(p => p.teamName !== match.teamA) ||
      teamB.some(p => p.teamName !== match.teamB)
    ) {
      return res.status(400).json({
        message: "Players must belong to their respective teams"
      });
    }

    match.teamAPlayers = teamAPlayers;
    match.teamBPlayers = teamBPlayers;

    await match.save();

    res.status(200).json({
      message: "Match squad assigned successfully",
      match
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to assign squad",
      error: error.message
    });
  }
};

module.exports = {
  createMatch,
  getAllMatches,
  getMatchById,
  updateMatchStatus,
  assignSquad
};