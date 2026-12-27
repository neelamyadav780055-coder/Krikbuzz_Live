
import { useEffect, useState } from "react";
import api from "../services/api";

function AdminDashboard() {
  const [matches, setMatches] = useState([]);

  const [formData, setFormData] = useState({
    teamA: "",
    teamB: "",
    totalOvers: 20,
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchMatches = async () => {
    try {
      const response = await api.get("/matches");
      setMatches(response.data.matches || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to fetch matches"
      );
    }
  };

  useEffect(() => {
    let active = true;

    const loadMatches = async () => {
      try {
        const response = await api.get("/matches");
        if (active) {
          setMatches(response.data.matches || []);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || "Unable to fetch matches"
          );
        }
      }
    };

    loadMatches();
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Create Match
  const handleCreateMatch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      await api.post("/matches", {
        ...formData,
        totalOvers: Number(formData.totalOvers),
      });

      setMessage("Match created successfully!");

      setFormData({
        teamA: "",
        teamB: "",
        totalOvers: 20,
      });

      await fetchMatches();
    } catch (err) {
      setError(
        err.response?.data?.message || "Match creation failed"
      );
    } finally {
      setLoading(false);
    }
  };

  // Update Match Status
  const updateStatus = async (matchId, status) => {
    setMessage("");
    setError("");

    try {
      await api.patch(`/matches/${matchId}/status`, { status });

      setMessage("Match status updated successfully!");
      await fetchMatches();
    } catch (err) {
      setError(
        err.response?.data?.message || "Status update failed"
      );
    }
  };

  // Add Ball
  const addBall = async (
    matchId,
    runs = 0,
    extraType = "none",
    extras = 0,
    wickets = 0
  ) => {
    setMessage("");
    setError("");

    try {
      await api.post(`/balls/${matchId}`, {
        runs,
        extras,
        extraType,
        wickets,
      });

      setMessage(
        extraType === "none"
          ? "Ball added successfully!"
          : `${extraType} added successfully!`
      );

      await fetchMatches();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to add ball"
      );
    }
  };

  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  if (user?.role !== "admin") {
    return (
      <h2 className="admin-message">
        Admin access only. Please login as admin.
      </h2>
    );
  }

  return (
    <div className="admin-page">
      <h1>Admin Dashboard</h1>
      <p>Manage your cricket matches</p>

      {message && (
        <p className="admin-success">{message}</p>
      )}

      {error && (
        <p className="admin-error">{error}</p>
      )}

      {/* Create Match */}
      <div className="admin-form-card">
        <h2>Create New Match</h2>

        <form onSubmit={handleCreateMatch}>
          <input
            type="text"
            name="teamA"
            placeholder="Team A"
            value={formData.teamA}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="teamB"
            placeholder="Team B"
            value={formData.teamB}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="totalOvers"
            min="1"
            max="50"
            value={formData.totalOvers}
            onChange={handleChange}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Match"}
          </button>
        </form>
      </div>

      {/* Manage Matches */}
      <div className="admin-matches">
        <h2>Manage Matches</h2>

        {matches.length === 0 ? (
          <p>No matches available.</p>
        ) : (
          matches.map((match) => (
            <div className="admin-match-card" key={match._id}>
              <h3>
                {match.teamA} vs {match.teamB}
              </h3>

              <p>
                Status: <strong>{match.status}</strong>
              </p>

              <p>
                Score: {match.runs}/{match.wickets}
                {" | "}
                Overs: {Math.floor(match.legalBalls / 6)}.
                {match.legalBalls % 6}
                {" / "}
                {match.totalOvers}
              </p>

              {/* Upcoming Match */}
              {match.status === "upcoming" && (
                <button
                  onClick={() =>
                    updateStatus(match._id, "live")
                  }
                >
                  Start Match
                </button>
              )}

              {/* Live Match Scoring */}
              {match.status === "live" && (
                <div className="scoring-section">
                  <h4>Add Ball / Update Score</h4>

                  <div className="scoring-buttons">
                    <button
                      type="button"
                      onClick={() => addBall(match._id, 0)}
                    >
                      Dot Ball
                    </button>

                    <button
                      type="button"
                      onClick={() => addBall(match._id, 1)}
                    >
                      1 Run
                    </button>

                    <button
                      type="button"
                      onClick={() => addBall(match._id, 2)}
                    >
                      2 Runs
                    </button>

                    <button
                      type="button"
                      onClick={() => addBall(match._id, 3)}
                    >
                      3 Runs
                    </button>

                    <button
                      type="button"
                      onClick={() => addBall(match._id, 4)}
                    >
                      FOUR
                    </button>

                    <button
                      type="button"
                      onClick={() => addBall(match._id, 6)}
                    >
                      SIX
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        addBall(match._id, 0, "none", 0, 1)
                      }
                    >
                      WICKET
                    </button>
                  </div>

                  <h4>Extras</h4>

                  <div className="scoring-buttons">
                    {/* Wide */}
                    <button
                      type="button"
                      onClick={() =>
                        addBall(match._id, 0, "wide", 1)
                      }
                    >
                      Wide (+1)
                    </button>

                    {/* No Ball */}
                    <button
                      type="button"
                      onClick={() =>
                        addBall(match._id, 0, "noBall", 1)
                      }
                    >
                      No Ball (+1)
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        addBall(match._id, 1, "noBall", 1)
                      }
                    >
                      No Ball + 1 Run
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        addBall(match._id, 2, "noBall", 1)
                      }
                    >
                      No Ball + 2 Runs
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        addBall(match._id, 4, "noBall", 1)
                      }
                    >
                      No Ball + FOUR
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        addBall(match._id, 6, "noBall", 1)
                      }
                    >
                      No Ball + SIX
                    </button>

                    {/* Bye */}
                    {[1, 2, 3, 4].map((run) => (
                      <button
                        type="button"
                        key={`bye-${run}`}
                        onClick={() =>
                          addBall(match._id, 0, "bye", run)
                        }
                      >
                        Bye {run}
                      </button>
                    ))}

                    {/* Leg Bye */}
                    {[1, 2, 3, 4].map((run) => (
                      <button
                        type="button"
                        key={`legbye-${run}`}
                        onClick={() =>
                          addBall(match._id, 0, "legBye", run)
                        }
                      >
                        Leg Bye {run}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      updateStatus(match._id, "completed")
                    }
                  >
                    Complete Match
                  </button>
                </div>
              )}

              {match.status === "completed" && (
                <p>Match Completed</p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
