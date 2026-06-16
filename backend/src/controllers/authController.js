// backend/src/controllers/authController.js
// UPDATED: adds onboarding email trigger after internee registration

const prisma = require('../prisma/client');
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

exports.register = async (req, res) => {
  try {
    const { name, email, password, role, university, program, organization, profilePicture } = req.body;

    if (!name || !name.trim()) return res.status(400).json({ error: "Name is required" });
    if (!email || !email.trim()) return res.status(400).json({ error: "Email is required" });
    if (!password || password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters" });
    if (!role || !["INTERNEE", "COACH", "UNIVERSITY"].includes(role)) return res.status(400).json({ error: "Valid role is required" });

    const existingUser = await prisma.user.findUnique({ where: { email: email.trim() } });
    if (existingUser) return res.status(409).json({ error: "Email already registered" });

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
      userData.profilePicture = profilePicture.length > 2000000
        ? profilePicture.substring(0, 2000000)
        : profilePicture;
    }

    const user = await prisma.user.create({ data: userData });

    // ── Trigger onboarding email for internees (non-blocking) ──
    if (role === 'INTERNEE') {
      try {
        const { triggerOnboardingEmail } = require('../routes/n8nRoutes');
        triggerOnboardingEmail({
          interneeName: user.name,
          interneeEmail: user.email,
          companyName: user.company || 'Software House',
          coachName: 'Your Assigned Coach',
          coachEmail: '',
          supervisorName: 'University Supervisor',
          startDate: new Date().toLocaleDateString('en-PK'),
        });
      } catch (hookError) {
        console.error('Onboarding trigger error:', hookError);
      }
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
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
      },
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Registration failed: " + error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email and password are required" });

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ error: "Invalid email or password" });

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) return res.status(401).json({ error: "Invalid email or password" });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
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
    res.status(500).json({ error: "Login failed" });
  }
};

exports.getCurrentUser = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, name: true, email: true, role: true, company: true, university: true, program: true, organization: true, profilePicture: true, createdAt: true },
    });
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "Failed to get user" });
  }
};

exports.getCoaches = async (req, res) => {
  try {
    const coaches = await prisma.user.findMany({
      where: { role: "COACH" },
      select: { id: true, name: true, email: true, company: true },
      orderBy: { name: "asc" },
    });
    res.json(coaches);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch coaches" });
  }
};
