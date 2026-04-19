import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const path = req.query.path || [];
  const pathStr = Array.isArray(path) ? path.join('/') : path;
  const method = req.method;

  // Check authentication
  const authHeader = req.headers.authorization;
  let user = null;
  if (authHeader) {
    try {
      const token = authHeader.split(' ')[1];
      user = jwt.verify(token, JWT_SECRET);
    } catch (e) {
      return res.status(401).json({ error: "Invalid token" });
    }
  }

  // ==================== INTERNEE ROUTES ====================

  // GET /api/internee/profile
  if (pathStr === 'profile' && method === 'GET') {
    if (!user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    try {
      const profile = await prisma.user.findUnique({
        where: { id: user.id },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          university: true,
          program: true,
          organization: true,
          profilePicture: true,
          createdAt: true,
        },
      });
      return res.json(profile);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch profile" });
    }
  }

  // PUT /api/internee/profile
  if (pathStr === 'profile' && method === 'PUT') {
    if (!user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    try {
      const { name, university, program, profilePicture } = req.body;
      const updated = await prisma.user.update({
        where: { id: user.id },
        data: {
          ...(name && { name }),
          ...(university && { university }),
          ...(program && { program }),
          ...(profilePicture !== undefined && { profilePicture }),
        },
      });
      return res.json({ message: "Profile updated", user: updated });
    } catch (error) {
      return res.status(500).json({ error: "Failed to update profile" });
    }
  }

  // GET /api/internee/tasks
  if (pathStr === 'tasks' && method === 'GET') {
    if (!user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    try {
      const tasks = await prisma.task.findMany({
        where: { interneeId: user.id },
        include: {
          coach: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
      return res.json(tasks);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch tasks" });
    }
  }

  // PUT /api/internee/tasks/:id
  if (pathStr.match(/^tasks\/\d+$/) && method === 'PUT') {
    if (!user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    try {
      const taskId = parseInt(pathStr.split('/')[1], 10);
      const { status, submission } = req.body;
      
      const task = await prisma.task.update({
        where: { id: taskId, interneeId: user.id },
        data: {
          ...(status && { status }),
          ...(submission !== undefined && { submission }),
        },
      });
      return res.json({ message: "Task updated", task });
    } catch (error) {
      return res.status(500).json({ error: "Failed to update task" });
    }
  }

  // GET /api/internee/logs
  if (pathStr === 'logs' && method === 'GET') {
    if (!user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    try {
      const logs = await prisma.dailyLog.findMany({
        where: { userId: user.id },
        orderBy: { date: 'desc' },
      });
      return res.json(logs);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch logs" });
    }
  }

  // POST /api/internee/logs
  if (pathStr === 'logs' && method === 'POST') {
    if (!user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    try {
      const { date, mood, summary, challenges, learnings } = req.body;
      const log = await prisma.dailyLog.create({
        data: {
          userId: user.id,
          date: new Date(date),
          mood,
          summary,
          challenges,
          learnings,
        },
      });
      return res.status(201).json({ message: "Log created", log });
    } catch (error) {
      return res.status(500).json({ error: "Failed to create log" });
    }
  }

  // GET /api/internee/attendance
  if (pathStr === 'attendance' && method === 'GET') {
    if (!user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    try {
      const attendance = await prisma.attendance.findMany({
        where: { userId: user.id },
        orderBy: { date: 'desc' },
      });
      return res.json(attendance);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch attendance" });
    }
  }

  // POST /api/internee/attendance
  if (pathStr === 'attendance' && method === 'POST') {
    if (!user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    try {
      const { date, status, checkInTime, checkOutTime } = req.body;
      const record = await prisma.attendance.create({
        data: {
          userId: user.id,
          date: new Date(date),
          status,
          checkInTime,
          checkOutTime,
        },
      });
      return res.status(201).json({ message: "Attendance recorded", record });
    } catch (error) {
      return res.status(500).json({ error: "Failed to record attendance" });
    }
  }

  // GET /api/internee/cv
  if (pathStr === 'cv' && method === 'GET') {
    if (!user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    try {
      const cv = await prisma.cV.findFirst({
        where: { userId: user.id },
        orderBy: { createdAt: 'desc' },
      });
      return res.json(cv);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch CV" });
    }
  }

  // POST /api/internee/cv
  if (pathStr === 'cv' && method === 'POST') {
    if (!user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    try {
      const { summary, skills, education, experience, projects } = req.body;
      const cv = await prisma.cV.create({
        data: {
          userId: user.id,
          summary,
          skills,
          education,
          experience,
          projects,
        },
      });
      return res.status(201).json({ message: "CV created", cv });
    } catch (error) {
      return res.status(500).json({ error: "Failed to create CV" });
    }
  }

  // GET /api/internee/reports
  if (pathStr === 'reports' && method === 'GET') {
    if (!user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    try {
      const reports = await prisma.weeklyReport.findMany({
        where: { userId: user.id },
        orderBy: { weekStart: 'desc' },
      });
      return res.json(reports);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch reports" });
    }
  }

  // POST /api/internee/reports
  if (pathStr === 'reports' && method === 'POST') {
    if (!user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    try {
      const { weekStart, accomplishments, challenges, nextWeekGoals } = req.body;
      const report = await prisma.weeklyReport.create({
        data: {
          userId: user.id,
          weekStart: new Date(weekStart),
          accomplishments,
          challenges,
          nextWeekGoals,
        },
      });
      return res.status(201).json({ message: "Report submitted", report });
    } catch (error) {
      return res.status(500).json({ error: "Failed to submit report" });
    }
  }

  // GET /api/internee/coach
  if (pathStr === 'coach' && method === 'GET') {
    if (!user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    try {
      const assignment = await prisma.coachAssignment.findFirst({
        where: { interneeId: user.id },
        include: {
          coach: { select: { id: true, name: true, email: true, organization: true } },
        },
      });
      return res.json(assignment);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch coach" });
    }
  }

  // POST /api/internee/rate
  if (pathStr === 'rate' && method === 'POST') {
    if (!user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    try {
      const { coachId, rating, feedback } = req.body;
      const rate = await prisma.coachRating.create({
        data: {
          coachId: parseInt(coachId, 10),
          interneeId: user.id,
          rating,
          feedback,
        },
      });
      return res.status(201).json({ message: "Rating submitted", rate });
    } catch (error) {
      return res.status(500).json({ error: "Failed to submit rating" });
    }
  }

  return res.status(404).json({ error: "Endpoint not found" });
}