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

  // Check coach role
  if (!user || user.role !== 'COACH') {
    return res.status(403).json({ error: "Coach access required" });
  }

  // ==================== COACH ROUTES ====================

  // GET /api/coach/internees
  if (path === 'internees' && method === 'GET') {
    try {
      const internees = await prisma.user.findMany({
        where: { assignedCoachId: user.id, role: 'INTERNEE' },
        select: {
          id: true,
          name: true,
          email: true,
          university: true,
          program: true,
          profilePicture: true,
          createdAt: true,
        },
      });
      return res.json(internees);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch internees" });
    }
  }

  // GET /api/coach/internees/:interneeId
  if (path.match(/^internees\/\d+$/) && method === 'GET') {
    try {
      const interneeId = parseInt(path.split('/')[1], 10);
      
      const internee = await prisma.user.findUnique({
        where: { id: interneeId },
        include: {
          dailyLogs: { orderBy: { date: 'desc' }, take: 30 },
          tasks: { orderBy: { createdAt: 'desc' } },
          attendance: { orderBy: { date: 'desc' }, take: 30 },
          weeklyReports: { orderBy: { weekStart: 'desc' } },
          evaluations: { orderBy: { createdAt: 'desc' } },
        },
      });

      if (!internee) {
        return res.status(404).json({ error: "Internee not found" });
      }

      return res.json(internee);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch internee details" });
    }
  }

  // POST /api/coach/tasks
  if (path === 'tasks' && method === 'POST') {
    try {
      const { assignedTo, title, description, dueDate } = req.body;

      if (!assignedTo || !title) {
        return res.status(400).json({ error: "assignedTo and title are required" });
      }

      const task = await prisma.task.create({
        data: {
          assignedTo,
          createdBy: user.id,
          title,
          description,
          dueDate: dueDate ? new Date(dueDate) : null,
          status: 'TODO',
        },
      });

      return res.status(201).json(task);
    } catch (error) {
      return res.status(500).json({ error: "Failed to assign task" });
    }
  }

  // GET /api/coach/tasks
  if (path === 'tasks' && method === 'GET') {
    try {
      const tasks = await prisma.task.findMany({
        where: { createdBy: user.id },
        include: {
          assignedToUser: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
      return res.json(tasks);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch tasks" });
    }
  }

  // GET /api/coach/internees/:interneeId/logs
  if (path.match(/^internees\/\d+\/logs$/) && method === 'GET') {
    try {
      const interneeId = parseInt(path.split('/')[1], 10);
      
      const logs = await prisma.dailyLog.findMany({
        where: { userId: interneeId },
        orderBy: { date: 'desc' },
      });
      return res.json(logs);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch logs" });
    }
  }

  // POST /api/coach/logs/:logId/feedback
  if (path.match(/^logs\/\d+\/feedback$/) && method === 'POST') {
    try {
      const logId = parseInt(path.split('/')[1], 10);
      const { feedback, responseTimeHours } = req.body;

      if (!feedback) {
        return res.status(400).json({ error: "feedback is required" });
      }

      const log = await prisma.dailyLog.update({
        where: { id: logId },
        data: {
          coachFeedback: feedback,
          responseTimeHours: responseTimeHours || null,
        },
      });

      return res.json(log);
    } catch (error) {
      return res.status(500).json({ error: "Failed to submit feedback" });
    }
  }

  // POST /api/coach/evaluations
  if (path === 'evaluations' && method === 'POST') {
    try {
      const { interneeId, rating, feedback, evaluationType } = req.body;

      if (!interneeId || !rating) {
        return res.status(400).json({ error: "interneeId and rating are required" });
      }

      const evaluation = await prisma.evaluation.create({
        data: {
          coachId: user.id,
          interneeId,
          rating,
          feedback,
          evaluationType,
        },
      });

      return res.status(201).json(evaluation);
    } catch (error) {
      return res.status(500).json({ error: "Failed to submit evaluation" });
    }
  }

  // GET /api/coach/evaluations
  if (path === 'evaluations' && method === 'GET') {
    try {
      const evaluations = await prisma.evaluation.findMany({
        where: { coachId: user.id },
        include: {
          internee: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
      return res.json(evaluations);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch evaluations" });
    }
  }

  // GET /api/coach/cvs
  if (path === 'cvs' && method === 'GET') {
    try {
      const cvs = await prisma.cV.findMany({
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
        orderBy: { uploadedAt: 'desc' },
      });
      return res.json(cvs);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch CVs" });
    }
  }

  // GET /api/coach/internees/:interneeId/cv
  if (path.match(/^internees\/\d+\/cv$/) && method === 'GET') {
    try {
      const interneeId = parseInt(path.split('/')[1], 10);
      
      const cv = await prisma.cV.findFirst({
        where: { userId: interneeId },
        orderBy: { uploadedAt: 'desc' },
      });
      return res.json(cv);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch CV" });
    }
  }

  // GET /api/coach/alerts/burnout
  if (path === 'alerts/burnout' && method === 'GET') {
    try {
      const internees = await prisma.user.findMany({
        where: { assignedCoachId: user.id, role: 'INTERNEE' },
        include: {
          dailyLogs: {
            where: {
              date: { gte: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) }
            },
            orderBy: { date: 'desc' },
          },
        },
      });

      const alerts = [];
      for (const internee of internees) {
        const badMoodCount = internee.dailyLogs.filter(log => log.mood === 'BAD').length;
        if (badMoodCount >= 3) {
          alerts.push({
            interneeId: internee.id,
            name: internee.name,
            badMoodDays: badMoodCount,
            message: `${internee.name} has reported ${badMoodCount} bad mood days in the last 2 weeks`,
          });
        }
      }

      return res.json(alerts);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch burnout alerts" });
    }
  }

  // GET /api/coach/internees/:interneeId/stats
  if (path.match(/^internees\/\d+\/stats$/) && method === 'GET') {
    try {
      const interneeId = parseInt(path.split('/')[1], 10);
      
      const tasks = await prisma.task.findMany({ where: { assignedTo: interneeId } });
      const logs = await prisma.dailyLog.findMany({ where: { userId: interneeId } });
      const attendance = await prisma.attendance.findMany({ where: { userId: interneeId } });

      const stats = {
        totalTasks: tasks.length,
        completedTasks: tasks.filter(t => t.status === 'DONE').length,
        totalLogs: logs.length,
        attendanceRate: attendance.length > 0 
          ? (attendance.filter(a => a.status === 'PRESENT').length / attendance.length * 100).toFixed(2)
          : 0,
      };

      return res.json(stats);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch stats" });
    }
  }

  // POST /api/coach/internees/:interneeId/complete
  if (path.match(/^internees\/\d+\/complete$/) && method === 'POST') {
    try {
      const interneeId = parseInt(path.split('/')[1], 10);
      
      const internee = await prisma.user.update({
        where: { id: interneeId },
        data: { internshipCompleted: true, internshipEndDate: new Date() },
      });

      return res.json({ message: "Internship marked as complete", internee });
    } catch (error) {
      return res.status(500).json({ error: "Failed to mark complete" });
    }
  }

  return res.status(404).json({ error: "Endpoint not found" });
}