require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { authenticateToken } = require("./src/middleware/auth");

const app = express();

// Configure CORS to allow requests from Vercel frontend
const corsOptions = {
  origin: [
    'https://intrnee-management-system.vercel.app',
    'https://intrnee-management-system-production.up.railway.app',
    'http://localhost:5173',
    'http://localhost:3000'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "Server is running" });
});

// Routes
app.use("/api/auth", require("./src/routes/authRoutes"));
app.use("/api/internee", authenticateToken, require("./src/routes/interneeRoutes"));
app.use("/api/coach", authenticateToken, require("./src/routes/coachRoutes"));
app.use("/api/university", require("./src/routes/universityRoutes"));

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