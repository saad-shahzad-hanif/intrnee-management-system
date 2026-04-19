require("dotenv").config();
const { PrismaClient } = require('@prisma/client');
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

  // Check authentication
  const authHeader = req.headers.authorization;
  let user = null;
  if (authHeader) {
    try {
      const token = authHeader.split(' ')[1];
      user = jwt.verify(token, JWT_SECRET);
      req.user = user;
    } catch (e) {
      // Token invalid
    }
  }

  const path = req.url;

  // ==================== INTERNEE ROUTES ====================

  // Get internee profile
  if (path === '/profile' && req.method === 'GET' && user) {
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

  // Get internee tasks
  if (path === '/tasks' && req.method === 'GET' && user) {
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

  // Update task status
  if (path.match(/^\/tasks\/\d+\/status$/) && req.method === 'PUT' && user) {
    try {
      const taskId = parseInt(path.split('/')[2], 10);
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

  // Get daily logs
  if (path === '/logs' && req.method === 'GET' && user) {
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

  // Create daily log
  if (path === '/logs' && req.method === 'POST' && user) {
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

  // Get attendance records
  if (path === '/attendance' && req.method === 'GET' && user) {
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

  // Check in attendance
  if (path === '/attendance/check-in' && req.method === 'POST' && user) {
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

  // Get CV
  if (path === '/cv' && req.method === 'GET' && user) {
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

  // Upload CV
  if (path === '/cv/upload' && req.method === 'POST' && user) {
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

  // Get weekly reports
  if (path === '/reports/weekly' && req.method === 'GET' && user) {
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

  // Submit weekly report
  if (path === '/reports/weekly' && req.method === 'POST' && user) {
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

  // Rate coach
  if (path === '/coach/rate' && req.method === 'POST' && user) {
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
};