import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

export default async function handler(request) {
  // Set CORS headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers });
  }

  // Parse URL to get path
  const url = new URL(request.url);
  const path = url.pathname.replace('/api/auth/', '');
  const method = request.method;

  // ==================== AUTH ROUTES ====================

  // POST /api/auth/register
  if (path === 'register' && method === 'POST') {
    try {
      const body = await request.json();
      const { name, email, password, role, university, program, organization, profilePicture } = body;

      if (!name || !name.trim()) {
        return new Response(JSON.stringify({ error: "Name is required" }), { status: 400, headers });
      }

      if (!email || !email.trim()) {
        return new Response(JSON.stringify({ error: "Email is required" }), { status: 400, headers });
      }

      if (!password || password.length < 6) {
        return new Response(JSON.stringify({ error: "Password must be at least 6 characters" }), { status: 400, headers });
      }

      if (!role || !["INTERNEE", "COACH", "UNIVERSITY"].includes(role)) {
        return new Response(JSON.stringify({ error: "Valid role is required" }), { status: 400, headers });
      }

      const existingUser = await prisma.user.findUnique({
        where: { email: email.trim() },
      });

      if (existingUser) {
        return new Response(JSON.stringify({ error: "Email already registered" }), { status: 409, headers });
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

      const user = await prisma.user.create({
        data: userData,
      });

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      return new Response(JSON.stringify({
        message: "User registered successfully",
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      }), { status: 201, headers });
    } catch (error) {
      console.error("Register error:", error);
      return new Response(JSON.stringify({ error: "Registration failed" }), { status: 500, headers });
    }
  }

  // POST /api/auth/login
  if (path === 'login' && method === 'POST') {
    try {
      const body = await request.json();
      const { email, password } = body;

      if (!email || !email.trim()) {
        return new Response(JSON.stringify({ error: "Email is required" }), { status: 400, headers });
      }

      if (!password) {
        return new Response(JSON.stringify({ error: "Password is required" }), { status: 400, headers });
      }

      const user = await prisma.user.findUnique({
        where: { email: email.trim() },
      });

      if (!user) {
        return new Response(JSON.stringify({ error: "Invalid email or password" }), { status: 401, headers });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);

      if (!isValidPassword) {
        return new Response(JSON.stringify({ error: "Invalid email or password" }), { status: 401, headers });
      }

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      return new Response(JSON.stringify({
        message: "Login successful",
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
      }), { status: 200, headers });
    } catch (error) {
      console.error("Login error:", error);
      return new Response(JSON.stringify({ error: "Login failed" }), { status: 500, headers });
    }
  }

  // GET /api/auth/me
  if (path === 'me' && method === 'GET') {
    try {
      const authHeader = request.headers.get('authorization');
      if (!authHeader) {
        return new Response(JSON.stringify({ error: "No token provided" }), { status: 401, headers });
      }

      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);

      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
      });

      if (!user) {
        return new Response(JSON.stringify({ error: "User not found" }), { status: 404, headers });
      }

      return new Response(JSON.stringify({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        university: user.university,
        program: user.program,
        organization: user.organization,
      }), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Invalid token" }), { status: 401, headers });
    }
  }

  // GET /api/auth/coaches
  if (path === 'coaches' && method === 'GET') {
    try {
      const coaches = await prisma.user.findMany({
        where: { role: 'COACH' },
        select: {
          id: true,
          name: true,
          email: true,
          organization: true,
        },
      });
      return new Response(JSON.stringify(coaches), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch coaches" }), { status: 500, headers });
    }
  }

  return new Response(JSON.stringify({ error: "Endpoint not found" }), { status: 404, headers });
}