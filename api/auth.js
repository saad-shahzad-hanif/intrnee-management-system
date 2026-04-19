require("dotenv").config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

module.exports = async (req, res) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', 'https://intrnee-management-system.vercel.app');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const path = req.url;

  // ==================== AUTH ROUTES ====================

  // Register
  if (path === '/register' && req.method === 'POST') {
    try {
      const { name, email, password, role, university, program, organization, profilePicture } = req.body;

      if (!name || !name.trim()) {
        return res.status(400).json({ error: "Name is required" });
      }

      if (!email || !email.trim()) {
        return res.status(400).json({ error: "Email is required" });
      }

      if (!password || password.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters" });
      }

      if (!role || !["INTERNEE", "COACH", "UNIVERSITY"].includes(role)) {
        return res.status(400).json({ error: "Valid role is required" });
      }

      const existingUser = await prisma.user.findUnique({
        where: { email: email.trim() },
      });

      if (existingUser) {
        return res.status(409).json({ error: "Email already registered" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const userData = {
        name: name.trim(),
        email: email.trim(),
        password: hashedPassword,
        role: role.toUpperCase(),
      };

      if (role === 'INTERNEE') {
        if (university) userData.university = university.trim();
        if (program) userData.program = program.trim();
      } else if (role === 'COACH') {
        if (organization) userData.organization = organization.trim();
      } else if (role === 'UNIVERSITY') {
        if (university) userData.university = university.trim();
      }

      if (profilePicture && typeof profilePicture === 'string') {
        if (profilePicture.length > 2000000) {
          userData.profilePicture = profilePicture.substring(0, 2000000);
        } else {
          userData.profilePicture = profilePicture;
        }
      }

      const user = await prisma.user.create({
        data: userData,
      });

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      return res.status(201).json({
        message: "User registered successfully",
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          university: user.university,
          program: user.program,
          organization: user.organization,
          profilePicture: user.profilePicture,
        },
      });
    } catch (error) {
      console.error("Registration error:", error);
      return res.status(500).json({ error: "Registration failed: " + error.message });
    }
  }

  // Login
  if (path === '/login' && req.method === 'POST') {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
      }

      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);

      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      return res.json({
        message: "Login successful",
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          company: user.company,
          university: user.university,
          program: user.program,
          organization: user.organization,
          profilePicture: user.profilePicture,
        },
      });
    } catch (error) {
      console.error("Login error:", error);
      return res.status(500).json({ error: "Login failed" });
    }
  }

  // Get current user
  if (path === '/me' && req.method === 'GET') {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader) {
        return res.status(401).json({ error: "No token provided" });
      }

      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);

      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          company: true,
          university: true,
          program: true,
          organization: true,
          profilePicture: true,
          createdAt: true,
        },
      });

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      return res.json({ user });
    } catch (error) {
      return res.status(401).json({ error: "Invalid token" });
    }
  }

  // Get coaches
  if (path === '/coaches' && req.method === 'GET') {
    try {
      const coaches = await prisma.user.findMany({
        where: { role: 'COACH' },
        select: {
          id: true,
          name: true,
          email: true,
          organization: true,
          profilePicture: true,
        },
      });
      return res.json({ coaches });
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch coaches" });
    }
  }

  return res.status(404).json({ error: "Endpoint not found" });
};