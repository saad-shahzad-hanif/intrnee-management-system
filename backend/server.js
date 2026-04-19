require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { authenticateToken } = require("./src/middleware/auth");

const app = express();

app.use(express.json());
app.use(cors());

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "Server is running" });
});

// Routes
app.use("/api/auth", require("./src/routes/authRoutes"));
app.use("/api/internee", authenticateToken, require("./src/routes/interneeRoutes"));
app.use("/api/coach", authenticateToken, require("./src/routes/coachRoutes"));
app.use("/api/university", require("./src/routes/universityRoutes"));
app.use("/api/n8n", require("./src/routes/n8nRoutes"));

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});