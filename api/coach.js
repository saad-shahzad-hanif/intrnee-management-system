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

  // Coach role required for all routes
  if (!user || user.role !== 'COACH') {
    return res.status(403).json({ error: "Coach access required" });
  }

  // ==================== COACH ROUTES ====================

  // GET /api/coach/internees
  if (pathStr === 'internees' && method === 'GET') {
    try {
      const assignments = await prisma.coachAssignment.findMany({
        where: { coachId: user.id },
        include: {
          internee: {
            select: {
              id: true,
              name: true,
              email: true,
              university: true,
              program: true,
            },
          },
        },
      });
      return res.json(assignments.map(a => a.internee));
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch internees" });
    }
  }

  // GET /api/coach/tasks
  if (pathStr === 'tasks' && method === 'GET') {
    try {
      const assignments = await prisma.coachAssignment.findMany({
        where: { coachId: user.id },
        select: { interneeId: true },
      });
      const interneeIds = assignments.map(a => a.interneeId);

      const tasks = await prisma.task.findMany({
        where: { interneeId: { in: interneeIds } },
        include: {
          internee: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
      return res.json(tasks);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch tasks" });
    }
  }

  // POST /api/coach/tasks
  if (pathStr === 'tasks' && method === 'POST') {
    try {
      const { interneeId, title, description, dueDate } = req.body;
      const task = await prisma.task.create({
        data: {
          interneeId: parseInt(interneeId, 10),
          coachId: user.id,
          title,
          description,
          dueDate: dueDate ? new Date(dueDate) : null,
        },
      });
      return res.status(201).json({ message: "Task created", task });
    } catch (error) {
      return res.status(500).json({ error: "Failed to create task" });
    }
  }

  // PUT /api/coach/tasks/:id
  if (pathStr.match(/^tasks\/\d+$/) && method === 'PUT') {
    try {
      const taskId = parseInt(pathStr.split('/')[1], 10);
      const { status, feedback } = req.body;
      const task = await prisma.task.update({
        where: { id: taskId, coachId: user.id },
        data: {
          ...(status && { status }),
          ...(feedback !== undefined && { feedback }),
        },
      });
      return res.json({ message: "Task updated", task });
    } catch (error) {
      return res.status(500).json({ error: "Failed to update task" });
    }
  }

  // GET /api/coach/logs
  if (pathStr === 'logs' && method === 'GET') {
    try {
      const assignments = await prisma.coachAssignment.findMany({
        where: { coachId: user.id },
        select: { interneeId: true },
      });
      const interneeIds = assignments.map(a => a.interneeId);

      const logs = await prisma.dailyLog.findMany({
        where: { userId: { in: interneeIds } },
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
        orderBy: { date: 'desc' },
      });
      return res.json(logs);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch logs" });
    }
  }

  // GET /api/coach/evaluations
  if (pathStr === 'evaluations' && method === 'GET') {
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

  // POST /api/coach/evaluations
  if (pathStr === 'evaluations' && method === 'POST') {
    try {
      const { interneeId, rating, feedback, strengths, improvements } = req.body;
      const evaluation = await prisma.evaluation.create({
        data: {
          interneeId: parseInt(interneeId, 10),
          coachId: user.id,
          rating,
          feedback,
          strengths,
          improvements,
        },
      });
      return res.status(201).json({ message: "Evaluation created", evaluation });
    } catch (error) {
      return res.status(500).json({ error: "Failed to create evaluation" });
    }
  }

  // GET /api/coach/cvs
  if (pathStr === 'cvs' && method === 'GET') {
    try {
      const assignments = await prisma.coachAssignment.findMany({
        where: { coachId: user.id },
        select: { interneeId: true },
      });
      const interneeIds = assignments.map(a => a.interneeId);

      const cvs = await prisma.cV.findMany({
        where: { userId: { in: interneeIds } },
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
      });
      return res.json(cvs);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch CVs" });
    }
  }

  // GET /api/coach/alerts
  if (pathStr === 'alerts' && method === 'GET') {
    try {
      const assignments = await prisma.coachAssignment.findMany({
        where: { coachId: user.id },
        select: { interneeId: true },
      });
      const interneeIds = assignments.map(a => a.interneeId);

      const twoWeeksAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
      const logs = await prisma.dailyLog.findMany({
        where: {
          userId: { in: interneeIds },
          date: { gte: twoWeeksAgo },
          mood: 'BAD',
        },
        include: {
          user: { select: { id: true, name: true, email: true, university: true } },
        },
      });
      return res.json(logs);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch alerts" });
    }
  }

  // GET /api/coach/stats
  if (pathStr === 'stats' && method === 'GET') {
    try {
      const assignments = await prisma.coachAssignment.findMany({
        where: { coachId: user.id },
        select: { interneeId: true },
      });
      const interneeIds = assignments.map(a => a.interneeId);

      const totalInternees = interneeIds.length;
      
      const tasks = await prisma.task.findMany({
        where: { interneeId: { in: interneeIds } },
      });
      const completedTasks = tasks.filter(t => t.status === 'COMPLETED').length;

      const logs = await prisma.dailyLog.findMany({
        where: { userId: { in: interneeIds } },
      });

      return res.json({
        totalInternees,
        completedTasks,
        totalLogs: logs.length,
      });
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch stats" });
    }
  }

  // POST /api/coach/complete
  if (pathStr === 'complete' && method === 'POST') {
    try {
      const { interneeId } = req.body;
      
      // Create certificate
      const certificate = await prisma.certificate.create({
        data: {
          userId: parseInt(interneeId, 10),
          status: 'PENDING',
        },
      });
      return res.status(201).json({ message: "Internee completed", certificate });
    } catch (error) {
      return res.status(500).json({ error: "Failed to complete internee" });
    }
  }

  return res.status(404).json({ error: "Endpoint not found" });
}