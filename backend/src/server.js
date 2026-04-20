require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();

<<<<<<< HEAD
// Configure CORS - allow all for now (can restrict later)
app.use(cors({
  origin: "*",
  methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
  credentials: true,
});

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
=======
// Configure CORS to allow requests from Vercel frontend
app.use(cors({
  origin: function(origin, callback) {
    const allowed = [
      'http://localhost:5173',
      'http://localhost:5174',
      process.env.FRONTEND_URL,
    ].filter(Boolean)

    if (!origin || allowed.includes(origin)) {
      callback(null, true)
    } else {
      callback(new Error('CORS blocked: ' + origin))
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-n8n-secret'],
}))

app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
>>>>>>> f5ea805f9f1b8d0e7c1351e3c8182e5005841a98

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/internee", require("./routes/interneeRoutes"));
app.use("/api/coach", require("./routes/coachRoutes"));
app.use("/api/university", require("./routes/universityRoutes"));

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "Server is running" });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

const PORT = process.env.PORT || 5000
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`)
})