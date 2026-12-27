import { Link, NavLink } from "react-router-dom";
import { Trophy, Menu, X, UserRound, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem("user") || "null")
  );

  useEffect(() => {
    const syncUser = () =>
      setUser(JSON.parse(localStorage.getItem("user") || "null"));

    window.addEventListener("storage", syncUser);
    window.addEventListener("authChanged", syncUser);
    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("authChanged", syncUser);
    };
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("authChanged"));
    setUser(null);
    setMenuOpen(false);
    navigate("/");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <Trophy size={27} />
        <span>Krik<span className="logo-highlight">buzz</span></span>
      </Link>

      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <X /> : <Menu />}
      </button>

      <div className={`nav-links ${menuOpen ? "active" : ""}`}>
        <NavLink to="/" onClick={() => setMenuOpen(false)}>
          Home
        </NavLink>

        <a href="/#live" onClick={() => setMenuOpen(false)}>
          Live Scores
        </a>

        {user?.role === "admin" && (
          <NavLink to="/admin" onClick={() => setMenuOpen(false)}>
            Admin
          </NavLink>
        )}

        {user ? (
          <div className="nav-user">
            <span><UserRound size={15} /> {user.name}</span>
            <button type="button" onClick={logout} aria-label="Logout">
              <LogOut size={17} />
            </button>
          </div>
        ) : (
          <NavLink
            to="/login"
            className="login-btn"
            onClick={() => setMenuOpen(false)}
          >
            Login
          </NavLink>
        )}
      </div>
    </nav>
  );
}

export default Navbar;