
const Innings = require("../models/Innings");
const Match = require("../models/Match");

// Create an innings
const createInnings = async (req, res) => {
  try {
    const { matchId } = req.params;
    const { inningsNumber, battingTeam, bowlingTeam } = req.body;

    if (![1, 2].includes(inningsNumber)) {
      return res.status(400).json({
        message: "Innings number must be 1 or 2"
      });
    }

    const match = await Match.findById(matchId);

    if (!match) {
      return res.status(404).json({
        message: "Match not found"
      });
    }

    if (match.status !== "live") {
      return res.status(400).json({
        message: "Match must be live"
      });
    }

    if (
      ![match.teamA, match.teamB].includes(battingTeam) ||
      ![match.teamA, match.teamB].includes(bowlingTeam) ||
      battingTeam === bowlingTeam
    ) {
      return res.status(400).json({
        message: "Invalid batting or bowling team"
      });
    }

    if (inningsNumber === 2) {
      const firstInnings = await Innings.findOne({
        matchId,
        inningsNumber: 1,
        status: "completed"
      });

      if (!firstInnings) {
        return res.status(400).json({
          message: "Complete first innings before starting second innings"
        });
      }

      if (
        battingTeam !== firstInnings.bowlingTeam ||
        bowlingTeam !== firstInnings.battingTeam
      ) {
        return res.status(400).json({
          message: "Teams must switch batting and bowling"
        });
      }
    }

    const innings = await Innings.create({
      matchId,
      inningsNumber,
      battingTeam,
      bowlingTeam,
      status: "in-progress"
    });

    match.currentInnings = inningsNumber;
    await match.save();

    res.status(201).json({
      message: "Innings created successfully",
      innings
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This innings already exists"
      });
    }

    res.status(500).json({
      message: "Failed to create innings",
      error: error.message
    });
  }
};


const setCurrentPlayers = async (req, res) => {
  try {
    const { matchId, inningsNumber } = req.params;

    const {
      striker,
      nonStriker,
      bowler
    } = req.body;

    if (!striker || !nonStriker || !bowler) {
      return res.status(400).json({
        message: "Select striker, non-striker and bowler"
      });
    }

    if (
      striker === nonStriker ||
      striker === bowler ||
      nonStriker === bowler
    ) {
      return res.status(400).json({
        message: "Select three different players"
      });
    }

    const innings = await Innings.findOne({
      matchId,
      inningsNumber: Number(inningsNumber),
      status: "in-progress"
    });

    if (!innings) {
      return res.status(404).json({
        message: "Active innings not found"
      });
    }

    const match = await Match.findById(matchId);

    if (!match) {
      return res.status(404).json({
        message: "Match not found"
      });
    }

    const battingPlayers =
      innings.battingTeam === match.teamA
        ? match.teamAPlayers
        : match.teamBPlayers;

    const bowlingPlayers =
      innings.bowlingTeam === match.teamA
        ? match.teamAPlayers
        : match.teamBPlayers;

    const battingIds = battingPlayers.map(id => id.toString());
    const bowlingIds = bowlingPlayers.map(id => id.toString());

    if (
      !battingIds.includes(striker) ||
      !battingIds.includes(nonStriker)
    ) {
      return res.status(400).json({
        message: "Batsmen must belong to batting team squad"
      });
    }

    if (!bowlingIds.includes(bowler)) {
      return res.status(400).json({
        message: "Bowler must belong to bowling team squad"
      });
    }

    innings.striker = striker;
    innings.nonStriker = nonStriker;
    innings.bowler = bowler;

    await innings.save();

    res.status(200).json({
      message: "Players selected successfully",
      innings
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to select players",
      error: error.message
    });
  }
};

const getMatchInnings = async (req, res) => {
  try {
    const { matchId } = req.params;

    const innings = await Innings.find({ matchId })
      .populate("striker", "name")
      .populate("nonStriker", "name")
      .populate("bowler", "name")
      .sort({ inningsNumber: 1 });

    res.status(200).json({
      count: innings.length,
      innings
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch innings",
      error: error.message
    });
  }
};
module.exports = {
  createInnings,
  setCurrentPlayers,
  getMatchInnings
};