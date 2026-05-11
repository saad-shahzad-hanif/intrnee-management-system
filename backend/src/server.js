// backend/src/server.js - FINAL VERSION with n8n route added
require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors({
  origin: "*",
  methods: "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS",
  allowedHeaders: "Content-Type,Authorization,x-n8n-secret",
  credentials: false,
}));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.get("/health", (req, res) => {
  res.json({ status: "Server is running" });
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/internee", require("./routes/interneeRoutes"));
app.use("/api/coach", require("./routes/coachRoutes"));
app.use("/api/university", require("./routes/universityRoutes"));
app.use("/api/n8n", require("./routes/n8nRoutes"));  // ← ADD THIS LINE

app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log("Server running on port " + PORT);
});
