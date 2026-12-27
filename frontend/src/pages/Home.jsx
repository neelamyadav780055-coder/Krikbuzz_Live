import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  Trophy,
  Radio,
  ArrowRight,
  RefreshCw
} from "lucide-react";

import api from "../services/api";

function Home() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMatches = async () => {
    try {
      setError("");

      const response = await api.get("/matches");

      // Supports both array and { matches: [] } response
      const data = response.data;

      const matchList = Array.isArray(data)
        ? data
        : data.matches || [];

      setMatches(matchList);

    } catch (err) {
      console.error("Match fetching error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load matches."
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const loadMatches = async () => {
      try {
        setError("");
        const response = await api.get("/matches");
        if (!active) return;
        const data = response.data;
        setMatches(Array.isArray(data) ? data : data.matches || []);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || "Unable to load matches."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadMatches();
    return () => {
      active = false;
    };
  }, []);

  const liveMatches = matches.filter(
    (match) => match.status === "live"
  );
  const upcomingMatches = matches.filter(
    (match) => match.status === "upcoming"
  );
  const completedMatches = matches.filter(
    (match) => match.status === "completed"
  );

  return (
    <main>
      <section className="hero">
        <div className="hero-content">
          <span className="hero-tag">
            <Activity size={16} />
            CRICKET ACTION STARTS HERE
          </span>

          <h1>
            Every Ball.
            <br />
            Every <span>Moment.</span>
          </h1>

          <p>
            Follow live cricket scores, match updates
            and every exciting moment with Krikbuzz Live.
          </p>

          <a href="#live" className="primary-btn">
            Explore Matches <ArrowRight size={18} />
          </a>
        </div>

        <div className="hero-icon">
          <Trophy size={130} strokeWidth={1} />
        </div>
      </section>

      <section className="features">
        <div className="feature-card">
          <Radio size={27} />
          <h3>Live Scores</h3>
          <p>Follow real-time match scores.</p>
        </div>

        <div className="feature-card">
          <Activity size={27} />
          <h3>Ball Updates</h3>
          <p>Get every ball-by-ball update.</p>
        </div>

        <div className="feature-card">
          <Trophy size={27} />
          <h3>Match Center</h3>
          <p>Stay connected with cricket action.</p>
        </div>
      </section>

      <section className="matches-section" id="live">
        <div className="section-heading">
          <div>
            <span className="section-label">
              CRICKET CENTER
            </span>
            <h2>Live Matches</h2>
          </div>

          <span className="live-indicator">
            <span className="live-dot"></span>
            LIVE
          </span>
        </div>

        {loading && (
          <div className="empty-matches">
            <RefreshCw className="spin" size={30} />
            <p>Loading matches...</p>
          </div>
        )}

        {!loading && error && (
          <div className="empty-matches">
            <p>{error}</p>
            <button className="primary-btn" onClick={fetchMatches}>
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && liveMatches.length === 0 && (
          <div className="empty-matches">
            <Trophy size={45} />
            <h3>No Live Matches</h3>
            <p>
              Live matches will appear here when available.
            </p>
          </div>
        )}

        {!loading && !error && liveMatches.length > 0 && (
          <div className="match-grid">
            {liveMatches.map((match) => (
              <div className="match-card" key={match._id}>
                <div className="match-card-top">
                  <span>LIVE MATCH</span>
                  <span className="live-dot"></span>
                </div>

                <h3>
                  {match.teamA} vs {match.teamB}
                </h3>

                <p className="match-score">
                  {match.runs ?? 0}/{match.wickets ?? 0}
                </p>

                <p className="match-detail">
                  {match.overs || `${Math.floor((match.legalBalls || 0) / 6)}.${(match.legalBalls || 0) % 6}`} Overs
                </p>

                <Link
                  to={`/match/${match._id}`}
                  className="match-link"
                >
                  View Match <ArrowRight size={16} />
                </Link>
              </div>
            ))}
          </div>
        )}

        {!loading && !error && upcomingMatches.length > 0 && (
          <div className="match-category">
            <h2>Upcoming Matches</h2>
            <div className="match-grid">
              {upcomingMatches.map((match) => (
                <div className="match-card upcoming-card" key={match._id}>
                  <div className="match-card-top">
                    <span>UPCOMING</span>
                  </div>
                  <h3>{match.teamA} vs {match.teamB}</h3>
                  <p className="match-detail">{match.totalOvers} overs</p>
                  <Link to={`/match/${match._id}`} className="match-link">
                    Match Details <ArrowRight size={16} />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {!loading && !error && completedMatches.length > 0 && (
          <div className="match-category">
            <h2>Recent Results</h2>
            <div className="match-grid">
              {completedMatches.map((match) => (
                <div className="match-card" key={match._id}>
                  <div className="match-card-top">
                    <span>COMPLETED</span>
                  </div>
                  <h3>{match.teamA} vs {match.teamB}</h3>
                  <p className="match-score">
                    {match.runs ?? 0}/{match.wickets ?? 0}
                  </p>
                  <Link to={`/match/${match._id}`} className="match-link">
                    View Result <ArrowRight size={16} />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

export default Home;