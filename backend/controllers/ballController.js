
const Match = require("../models/Match");
const Ball = require("../models/Ball");
const { getIO } = require("../sockets/socket");

// Add a new ball
const addBall = async (req, res) => {
  try {
    const { matchId } = req.params;

    let {
      runs = 0,
      extras = 0,
      wickets = 0,
      extraType,
      isLegal = true
    } = req.body;

    // Backward compatibility for old frontend requests
    if (!extraType) {
      if (extras > 0) {
        extraType = isLegal ? "bye" : "wide";
      } else {
        extraType = "none";
      }
    }

    const allowedExtraTypes = [
      "none",
      "wide",
      "noBall",
      "bye",
      "legBye"
    ];

    // Validate basic input
    if (
      !Number.isInteger(runs) || runs < 0 ||
      !Number.isInteger(extras) || extras < 0 ||
      !Number.isInteger(wickets) || ![0, 1].includes(wickets) ||
      !allowedExtraTypes.includes(extraType)
    ) {
      return res.status(400).json({
        message: "Invalid ball data"
      });
    }

    // Validate extras according to type
    if (extraType === "none" && extras !== 0) {
      return res.status(400).json({
        message: "Normal ball cannot have extras"
      });
    }

    if (
      ["wide", "noBall", "bye", "legBye"].includes(extraType) &&
      extras < 1
    ) {
      return res.status(400).json({
        message: "Extra runs must be at least 1"
      });
    }

    if (
      ["wide", "bye", "legBye"].includes(extraType) &&
      runs !== 0
    ) {
      return res.status(400).json({
        message: "Batsman runs are not allowed for this extra type"
      });
    }

    // Determine legal delivery automatically
    isLegal = !["wide", "noBall"].includes(extraType);

    // Find match
    const match = await Match.findById(matchId);

    if (!match) {
      return res.status(404).json({
        message: "Match not found"
      });
    }

    if (match.status !== "live") {
      return res.status(400).json({
        message: "Match is not live"
      });
    }

    if (match.wickets >= 10) {
      return res.status(400).json({
        message: "All wickets have fallen"
      });
    }

    if (match.legalBalls >= match.totalOvers * 6) {
      return res.status(400).json({
        message: "Innings overs are completed"
      });
    }

    // Update match score
    const updatedMatch = await Match.findOneAndUpdate(
      {
        _id: matchId,
        status: "live",
        wickets: { $lt: 10 },
        legalBalls: { $lt: match.totalOvers * 6 }
      },
      {
        $inc: {
          runs: runs + extras,
          wickets: wickets,
          legalBalls: isLegal ? 1 : 0,
          nextSeq: 1
        }
      },
      { new: true }
    );

    if (!updatedMatch) {
      return res.status(409).json({
        message: "Match score could not be updated. Please retry."
      });
    }

    const seq = updatedMatch.nextSeq - 1;

    // Save ball record
    const ball = await Ball.create({
      matchId,
      seq,
      innings: updatedMatch.currentInnings,
      runs,
      extras,
      extraType,
      wickets,
      isLegal
    });

    // Calculate overs
    const completedOvers = Math.floor(
      updatedMatch.legalBalls / 6
    );

    const ballsInOver = updatedMatch.legalBalls % 6;

    // Prepare scoreboard
    const scoreboard = {
      matchId,
      teamA: updatedMatch.teamA,
      teamB: updatedMatch.teamB,
      runs: updatedMatch.runs,
      wickets: updatedMatch.wickets,
      overs: `${completedOvers}.${ballsInOver}`,
      runRate:
        updatedMatch.legalBalls > 0
          ? Number(
              (
                updatedMatch.runs /
                (updatedMatch.legalBalls / 6)
              ).toFixed(2)
            )
          : 0,
      sequence: seq
    };

    // SOCKET.IO: Broadcast live ball and scoreboard
    const io = getIO();

    io.to(`match_${matchId}`).emit("newBall", {
      ball,
      scoreboard
    });

    console.log(`Live score updated for match: ${matchId}`);

    res.status(201).json({
      message: "Ball added successfully",
      ball,
      scoreboard
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to add ball",
      error: error.message
    });
  }
};


// Get all balls of a match
const getMatchBalls = async (req, res) => {
  try {
    const { matchId } = req.params;

    const afterSeq = Number(req.query.afterSeq || 0);

    if (!Number.isInteger(afterSeq) || afterSeq < 0) {
      return res.status(400).json({
        message: "Invalid sequence number"
      });
    }

    const match = await Match.findById(matchId);

    if (!match) {
      return res.status(404).json({
        message: "Match not found"
      });
    }

    const balls = await Ball.find({
      matchId,
      seq: { $gt: afterSeq }
    }).sort({ seq: 1 });

    res.status(200).json({
      count: balls.length,
      balls
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch balls",
      error: error.message
    });
  }
};


module.exports = {
  addBall,
  getMatchBalls
};
