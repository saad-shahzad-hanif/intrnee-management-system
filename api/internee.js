import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

export default async function handler(request) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers });
  }

  const url = new URL(request.url);
  const path = url.pathname.replace('/api/internee/', '');
  const method = request.method;

  // Check authentication
  const authHeader = request.headers.get('authorization');
  let user = null;
  if (authHeader) {
    try {
      const token = authHeader.split(' ')[1];
      user = jwt.verify(token, JWT_SECRET);
    } catch (e) {
      return new Response(JSON.stringify({ error: "Invalid token" }), { status: 401, headers });
    }
  }

  // ==================== INTERNEE ROUTES ====================

  // GET /api/internee/profile
  if (path === 'profile' && method === 'GET') {
    if (!user) {
      return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401, headers });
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
      return new Response(JSON.stringify(profile), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch profile" }), { status: 500, headers });
    }
  }

  // PUT /api/internee/profile
  if (path === 'profile' && method === 'PUT') {
    if (!user) {
      return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401, headers });
    }
    try {
      const body = await request.json();
      const { name, university, program, profilePicture } = body;
      const updated = await prisma.user.update({
        where: { id: user.id },
        data: {
          ...(name && { name }),
          ...(university && { university }),
          ...(program && { program }),
          ...(profilePicture !== undefined && { profilePicture }),
        },
      });
      return new Response(JSON.stringify({ message: "Profile updated", user: updated }), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to update profile" }), { status: 500, headers });
    }
  }

  // GET /api/internee/tasks
  if (path === 'tasks' && method === 'GET') {
    if (!user) {
      return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401, headers });
    }
    try {
      const tasks = await prisma.task.findMany({
        where: { interneeId: user.id },
        include: {
          coach: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
      return new Response(JSON.stringify(tasks), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch tasks" }), { status: 500, headers });
    }
  }

  // PUT /api/internee/tasks/:id
  if (path.match(/^tasks\/\d+$/) && method === 'PUT') {
    if (!user) {
      return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401, headers });
    }
    try {
      const taskId = parseInt(path.split('/')[1], 10);
      const body = await request.json();
      const { status, submission } = body;
      
      const task = await prisma.task.update({
        where: { id: taskId, interneeId: user.id },
        data: {
          ...(status && { status }),
          ...(submission !== undefined && { submission }),
        },
      });
      return new Response(JSON.stringify({ message: "Task updated", task }), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to update task" }), { status: 500, headers });
    }
  }

  // GET /api/internee/logs
  if (path === 'logs' && method === 'GET') {
    if (!user) {
      return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401, headers });
    }
    try {
      const logs = await prisma.dailyLog.findMany({
        where: { userId: user.id },
        orderBy: { date: 'desc' },
      });
      return new Response(JSON.stringify(logs), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch logs" }), { status: 500, headers });
    }
  }

  // POST /api/internee/logs
  if (path === 'logs' && method === 'POST') {
    if (!user) {
      return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401, headers });
    }
    try {
      const body = await request.json();
      const { date, mood, summary, challenges, learnings } = body;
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
      return new Response(JSON.stringify({ message: "Log created", log }), { status: 201, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to create log" }), { status: 500, headers });
    }
  }

  // GET /api/internee/attendance
  if (path === 'attendance' && method === 'GET') {
    if (!user) {
      return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401, headers });
    }
    try {
      const attendance = await prisma.attendance.findMany({
        where: { userId: user.id },
        orderBy: { date: 'desc' },
      });
      return new Response(JSON.stringify(attendance), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch attendance" }), { status: 500, headers });
    }
  }

  // POST /api/internee/attendance
  if (path === 'attendance' && method === 'POST') {
    if (!user) {
      return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401, headers });
    }
    try {
      const body = await request.json();
      const { date, status, checkInTime, checkOutTime } = body;
      const record = await prisma.attendance.create({
        data: {
          userId: user.id,
          date: new Date(date),
          status,
          checkInTime,
          checkOutTime,
        },
      });
      return new Response(JSON.stringify({ message: "Attendance recorded", record }), { status: 201, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to record attendance" }), { status: 500, headers });
    }
  }

  // GET /api/internee/cv
  if (path === 'cv' && method === 'GET') {
    if (!user) {
      return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401, headers });
    }
    try {
      const cv = await prisma.cV.findFirst({
        where: { userId: user.id },
        orderBy: { createdAt: 'desc' },
      });
      return new Response(JSON.stringify(cv), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch CV" }), { status: 500, headers });
    }
  }

  // POST /api/internee/cv
  if (path === 'cv' && method === 'POST') {
    if (!user) {
      return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401, headers });
    }
    try {
      const body = await request.json();
      const { summary, skills, education, experience, projects } = body;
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
      return new Response(JSON.stringify({ message: "CV created", cv }), { status: 201, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to create CV" }), { status: 500, headers });
    }
  }

  // GET /api/internee/reports
  if (path === 'reports' && method === 'GET') {
    if (!user) {
      return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401, headers });
    }
    try {
      const reports = await prisma.weeklyReport.findMany({
        where: { userId: user.id },
        orderBy: { weekStart: 'desc' },
      });
      return new Response(JSON.stringify(reports), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch reports" }), { status: 500, headers });
    }
  }

  // POST /api/internee/reports
  if (path === 'reports' && method === 'POST') {
    if (!user) {
      return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401, headers });
    }
    try {
      const body = await request.json();
      const { weekStart, accomplishments, challenges, nextWeekGoals } = body;
      const report = await prisma.weeklyReport.create({
        data: {
          userId: user.id,
          weekStart: new Date(weekStart),
          accomplishments,
          challenges,
          nextWeekGoals,
        },
      });
      return new Response(JSON.stringify({ message: "Report submitted", report }), { status: 201, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to submit report" }), { status: 500, headers });
    }
  }

  // GET /api/internee/coach
  if (path === 'coach' && method === 'GET') {
    if (!user) {
      return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401, headers });
    }
    try {
      const assignment = await prisma.coachAssignment.findFirst({
        where: { interneeId: user.id },
        include: {
          coach: { select: { id: true, name: true, email: true, organization: true } },
        },
      });
      return new Response(JSON.stringify(assignment), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch coach" }), { status: 500, headers });
    }
  }

  // POST /api/internee/rate
  if (path === 'rate' && method === 'POST') {
    if (!user) {
      return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401, headers });
    }
    try {
      const body = await request.json();
      const { coachId, rating, feedback } = body;
      const rate = await prisma.coachRating.create({
        data: {
          coachId: parseInt(coachId, 10),
          interneeId: user.id,
          rating,
          feedback,
        },
      });
      return new Response(JSON.stringify({ message: "Rating submitted", rate }), { status: 201, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to submit rating" }), { status: 500, headers });
    }
  }

  return new Response(JSON.stringify({ error: "Endpoint not found" }), { status: 404, headers });
}import 'dotenv/config';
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