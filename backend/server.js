
const express = require("express");
const cors = require("cors");
const http = require("http");
require("dotenv").config();

const connectDB = require("./config/db");

// Routes
const authRoutes = require("./routes/authRoutes");
const matchRoutes = require("./routes/matchRoutes");
const ballRoutes = require("./routes/ballRoutes");
const playerRoutes = require("./routes/playerRoutes");
const inningsRoutes = require("./routes/inningsRoutes");

// Middleware
const { protect } = require("./middleware/authMiddleware");

// Socket.IO
const { initializeSocket } = require("./sockets/socket");

const app = express();
const server = http.createServer(app);

// Middlewares
app.use(cors());
app.use(express.json());

// Health API
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Krikbuzz Live API is running"
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/balls", ballRoutes);
app.use("/api/players", playerRoutes);
app.use("/api/innings", inningsRoutes);

// Protected Profile API
app.get("/api/auth/me", protect, (req, res) => {
  res.json({
    message: "Authenticated successfully",
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    }
  });
});

// Start Server
const startServer = async () => {
  try {
    await connectDB();

    initializeSocket(server);

    const PORT = process.env.PORT || 5000;

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log("Socket.IO initialized successfully");
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
