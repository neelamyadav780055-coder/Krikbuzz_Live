function Footer() {
  return (
    <footer className="footer">
      <h2>Krik<span className="logo-highlight">buzz</span></h2>

      <p>
        Your destination for live cricket scores,
        match updates and cricket action.
      </p>

      <div className="footer-bottom">
        © {new Date().getFullYear()} Krikbuzz Live.
        All Rights Reserved.
      </div>
    </footer>
  );
}

export default Footer;