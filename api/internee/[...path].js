require("dotenv").config();
const { PrismaClient } = require('@prisma/client');
const jwt = require("jsonwebtoken");

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', 'https://intrnee-management-system.vercel.app');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const path = req.query.path || '';
  const method = req.method;

  // Check authentication
  const authHeader = req.headers.authorization;
  let user = null;
  if (authHeader) {
    try {
      const token = authHeader.split(' ')[1];
      user = jwt.verify(token, JWT_SECRET);
    } catch (e) {
      // Token invalid
    }
  }

  // ==================== INTERNEE ROUTES ====================

  // GET /api/internee/profile
  if (path === 'profile' && method === 'GET' && user) {
    try {
      const userData = await prisma.user.findUnique({
        where: { id: user.id },
        include: {
          assignedCoach: { select: { id: true, name: true, email: true } },
          dailyLogs: { orderBy: { date: 'desc' }, take: 30 },
          tasks: { orderBy: { createdAt: 'desc' } },
          attendance: { orderBy: { date: 'desc' }, take: 30 },
        }
      });
      return res.json(userData);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch profile" });
    }
  }

  // GET /api/internee/tasks
  if (path === 'tasks' && method === 'GET' && user) {
    try {
      const tasks = await prisma.task.findMany({
        where: { assignedTo: user.id },
        include: { creator: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' },
      });
      return res.json(tasks);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch tasks" });
    }
  }

  // PUT /api/internee/tasks/:taskId/status
  if (path.startsWith('tasks/') && path.endsWith('/status') && method === 'PUT' && user) {
    try {
      const taskId = parseInt(path.split('/')[1], 10);
      const { status } = req.body;

      const task = await prisma.task.findUnique({ where: { id: taskId } });
      if (!task || task.assignedTo !== user.id) {
        return res.status(403).json({ error: "Task not found or not assigned to you" });
      }

      const updatedTask = await prisma.task.update({
        where: { id: taskId },
        data: { status },
      });

      return res.json(updatedTask);
    } catch (error) {
      return res.status(500).json({ error: "Failed to update task" });
    }
  }

  // GET /api/internee/logs
  if (path === 'logs' && method === 'GET' && user) {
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
  if (path === 'logs' && method === 'POST' && user) {
    try {
      const { date, mood, text } = req.body;

      if (!date || !mood || !text) {
        return res.status(400).json({ error: "date, mood, and text are required" });
      }

      const logDate = new Date(date);
      logDate.setUTCHours(0, 0, 0, 0);

      const log = await prisma.dailyLog.upsert({
        where: { userId_date: { userId: user.id, date: logDate } },
        update: { mood, text },
        create: { userId: user.id, date: logDate, mood, text },
      });

      return res.status(201).json(log);
    } catch (error) {
      return res.status(500).json({ error: "Failed to create log" });
    }
  }

  // GET /api/internee/attendance
  if (path === 'attendance' && method === 'GET' && user) {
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

  // POST /api/internee/attendance/check-in
  if (path === 'attendance/check-in' && method === 'POST' && user) {
    try {
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);

      const attendance = await prisma.attendance.upsert({
        where: { userId_date: { userId: user.id, date: today } },
        update: { status: 'PRESENT', method: 'MANUAL' },
        create: { userId: user.id, date: today, status: 'PRESENT', method: 'MANUAL' },
      });

      return res.status(201).json(attendance);
    } catch (error) {
      return res.status(500).json({ error: "Failed to check in" });
    }
  }

  // GET /api/internee/cv
  if (path === 'cv' && method === 'GET' && user) {
    try {
      const cv = await prisma.cV.findFirst({
        where: { userId: user.id },
        orderBy: { uploadedAt: 'desc' },
      });
      return res.json(cv);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch CV" });
    }
  }

  // POST /api/internee/cv/upload
  if (path === 'cv/upload' && method === 'POST' && user) {
    try {
      const { fileName, fileUrl, fileData } = req.body;

      const cv = await prisma.cV.create({
        data: {
          userId: user.id,
          fileName,
          fileUrl,
          fileData,
        },
      });

      return res.status(201).json(cv);
    } catch (error) {
      return res.status(500).json({ error: "Failed to upload CV" });
    }
  }

  // GET /api/internee/reports/weekly
  if (path === 'reports/weekly' && method === 'GET' && user) {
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

  // POST /api/internee/reports/weekly
  if (path === 'reports/weekly' && method === 'POST' && user) {
    try {
      const { weekStart, summary, challenges, achievements } = req.body;

      const report = await prisma.weeklyReport.create({
        data: {
          userId: user.id,
          weekStart: new Date(weekStart),
          summary,
          challenges,
          achievements,
        },
      });

      return res.status(201).json(report);
    } catch (error) {
      return res.status(500).json({ error: "Failed to submit report" });
    }
  }

  // POST /api/internee/coach/rate
  if (path === 'coach/rate' && method === 'POST' && user) {
    try {
      const { rating, feedback } = req.body;

      const userData = await prisma.user.findUnique({ where: { id: user.id } });
      if (!userData || !userData.assignedCoachId) {
        return res.status(400).json({ error: "No coach assigned" });
      }

      const coachRating = await prisma.coachRating.create({
        data: {
          coachId: userData.assignedCoachId,
          interneeId: user.id,
          rating,
          feedback,
        },
      });

      return res.status(201).json(coachRating);
    } catch (error) {
      return res.status(500).json({ error: "Failed to rate coach" });
    }
  }

  return res.status(404).json({ error: "Endpoint not found" });
}