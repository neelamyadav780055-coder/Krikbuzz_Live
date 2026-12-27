
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";
import socket from "../services/socket";

// Commentary
function getCommentary(ball) {
  if (ball.wickets > 0) return "WICKET! Batsman is out!";

  if (ball.extraType === "wide")
    return `WIDE! ${ball.extras} extra run(s).`;

  if (ball.extraType === "noBall")
    return `NO BALL! ${ball.runs} batsman run(s) + ${ball.extras} extra run(s).`;

  if (ball.extraType === "bye")
    return `BYE! ${ball.extras} run(s) taken.`;

  if (ball.extraType === "legBye")
    return `LEG BYE! ${ball.extras} run(s) taken.`;

  if (ball.runs === 6) return "SIX! What a massive hit!";
  if (ball.runs === 4) return "FOUR! Beautiful boundary!";
  if (ball.runs === 0) return "Dot ball. No runs.";
  if (ball.runs === 1) return "Single taken.";
  if (ball.runs === 2) return "Two runs completed.";
  if (ball.runs === 3) return "Three runs completed.";

  return `${ball.runs} runs scored.`;
}

// Ball Label
function getBallLabel(ball) {
  if (ball.wickets > 0) return "WICKET";

  if (ball.extraType === "wide") return "WIDE";
  if (ball.extraType === "noBall") return "NO BALL";
  if (ball.extraType === "bye") return `BYE +${ball.extras}`;
  if (ball.extraType === "legBye") return `LEG BYE +${ball.extras}`;

  if (ball.runs === 6) return "SIX";
  if (ball.runs === 4) return "FOUR";
  if (ball.runs === 0) return "DOT";

  return `${ball.runs} RUN${ball.runs > 1 ? "S" : ""}`;
}

function LiveMatch() {
  const { matchId } = useParams();

  const [match, setMatch] = useState(null);
  const [scoreboard, setScoreboard] = useState(null);
  const [balls, setBalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const handleNewBall = ({ ball, scoreboard: updatedScore }) => {
      if (!active) return;

      setScoreboard(updatedScore);

      setMatch((previous) =>
        previous
          ? {
              ...previous,
              runs: updatedScore.runs,
              wickets: updatedScore.wickets,
              legalBalls:
                Math.floor(Number(updatedScore.overs.split(".")[0]) * 6) +
                Number(updatedScore.overs.split(".")[1]),
            }
          : previous
      );

      setBalls((previousBalls) => {
        if (previousBalls.some((item) => item.seq === ball.seq)) {
          return previousBalls;
        }

        return [...previousBalls, ball].sort(
          (a, b) => a.seq - b.seq
        );
      });
    };

    const handleConnect = () => {
      socket.emit("joinMatch", matchId);
    };

    const handleMatchStatus = (updatedMatch) => {
      if (!active) return;
      setMatch((previous) =>
        previous ? { ...previous, status: updatedMatch.status } : previous
      );
    };

    const loadMatch = async () => {
      try {
        setLoading(true);
        setError("");

        const [matchResponse, ballsResponse] = await Promise.all([
          api.get(`/matches/${matchId}`),
          api.get(`/balls/${matchId}`),
        ]);

        if (!active) return;

        const matchData = matchResponse.data.match;
        const ballData = ballsResponse.data.balls || [];

        setMatch(matchData);
        setBalls(ballData);

        const completedOvers = Math.floor(
          (matchData.legalBalls || 0) / 6
        );

        const ballsInOver = (matchData.legalBalls || 0) % 6;

        setScoreboard({
          matchId,
          teamA: matchData.teamA,
          teamB: matchData.teamB,
          runs: matchData.runs || 0,
          wickets: matchData.wickets || 0,
          overs: `${completedOvers}.${ballsInOver}`,
          runRate:
            matchData.legalBalls > 0
              ? Number(
                  (
                    (matchData.runs || 0) /
                    (matchData.legalBalls / 6)
                  ).toFixed(2)
                )
              : 0,
        });

        socket.on("connect", handleConnect);
        socket.on("newBall", handleNewBall);
        socket.on("matchStatus", handleMatchStatus);

        if (socket.connected) {
          handleConnect();
        } else {
          socket.connect();
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load match details"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadMatch();

    return () => {
      active = false;
      socket.off("connect", handleConnect);
      socket.off("newBall", handleNewBall);
      socket.off("matchStatus", handleMatchStatus);
      socket.disconnect();
    };
  }, [matchId]);

  if (loading) {
    return <h2 className="live-message">Loading match...</h2>;
  }

  if (error) {
    return <h2 className="live-error">{error}</h2>;
  }

  if (!match || !scoreboard) {
    return <h2 className="live-message">Match not found</h2>;
  }

  return (
    <div className="live-page">
      <div className="live-header">
        <span className="live-badge">
          {match.status === "live"
            ? "● LIVE SCORE"
            : match.status.toUpperCase()}
        </span>

        <h1>
          {scoreboard.teamA} vs {scoreboard.teamB}
        </h1>

        <p>Match ID: {matchId}</p>
      </div>

      <div className="score-card">
        <h2>Current Score</h2>

        <div className="score-number">
          {scoreboard.runs}/{scoreboard.wickets}
        </div>

        <div className="score-details">
          <div>
            <span>Overs</span>
            <strong>
              {scoreboard.overs} / {match.totalOvers}
            </strong>
          </div>

          <div>
            <span>Run Rate</span>
            <strong>{scoreboard.runRate}</strong>
          </div>
        </div>

        <p className="match-status">
          Match Status: {match.status}
        </p>
      </div>

      <div className="ball-history">
        <h2>Ball by Ball Commentary</h2>

        {balls.length === 0 ? (
          <p>No balls recorded yet.</p>
        ) : (
          [...balls].reverse().map((ball) => (
            <div className="ball-item" key={ball.seq}>
              <span>Ball {ball.seq}</span>

              <strong>{getBallLabel(ball)}</strong>

              <span>{getCommentary(ball)}</span>

              {ball.extras > 0 && (
                <span>Extras: {ball.extras}</span>
              )}

              {!ball.isLegal && (
                <span>Extra delivery – does not count in overs</span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default LiveMatch;
