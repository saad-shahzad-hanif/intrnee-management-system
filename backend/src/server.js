require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();

// CORS — allow localhost in dev and Vercel in production
app.use(cors({
  origin: function (origin, callback) {
    // Allow all origins — tighten after confirmed working
    return callback(null, true);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "x-n8n-secret"],
}));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Health check — open this URL in browser after deploying to confirm server is alive
app.get("/health", (req, res) => {
  res.json({ status: "Server is running", timestamp: new Date().toISOString() });
});

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/internee", require("./routes/interneeRoutes"));
app.use("/api/coach", require("./routes/coachRoutes"));
app.use("/api/university", require("./routes/universityRoutes"));
app.use("/api/n8n", require("./routes/n8nRoutes"));

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Global error:", err.message);
  res.status(500).json({ error: "Internal server error" });
});

// 0.0.0.0 is required — without it Railway cannot reach your server
const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});