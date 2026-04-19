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
  const path = url.pathname.replace('/api/coach/', '');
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

  // Coach role required for all routes
  if (!user || user.role !== 'COACH') {
    return new Response(JSON.stringify({ error: "Coach access required" }), { status: 403, headers });
  }

  // ==================== COACH ROUTES ====================

  // GET /api/coach/internees
  if (path === 'internees' && method === 'GET') {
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
      return new Response(JSON.stringify(assignments.map(a => a.internee)), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch internees" }), { status: 500, headers });
    }
  }

  // GET /api/coach/tasks
  if (path === 'tasks' && method === 'GET') {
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
      return new Response(JSON.stringify(tasks), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch tasks" }), { status: 500, headers });
    }
  }

  // POST /api/coach/tasks
  if (path === 'tasks' && method === 'POST') {
    try {
      const body = await request.json();
      const { interneeId, title, description, dueDate } = body;
      const task = await prisma.task.create({
        data: {
          interneeId: parseInt(interneeId, 10),
          coachId: user.id,
          title,
          description,
          dueDate: dueDate ? new Date(dueDate) : null,
        },
      });
      return new Response(JSON.stringify({ message: "Task created", task }), { status: 201, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to create task" }), { status: 500, headers });
    }
  }

  // PUT /api/coach/tasks/:id
  if (path.match(/^tasks\/\d+$/) && method === 'PUT') {
    try {
      const taskId = parseInt(path.split('/')[1], 10);
      const body = await request.json();
      const { status, feedback } = body;
      const task = await prisma.task.update({
        where: { id: taskId, coachId: user.id },
        data: {
          ...(status && { status }),
          ...(feedback !== undefined && { feedback }),
        },
      });
      return new Response(JSON.stringify({ message: "Task updated", task }), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to update task" }), { status: 500, headers });
    }
  }

  // GET /api/coach/logs
  if (path === 'logs' && method === 'GET') {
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
      return new Response(JSON.stringify(logs), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch logs" }), { status: 500, headers });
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
      return new Response(JSON.stringify(evaluations), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch evaluations" }), { status: 500, headers });
    }
  }

  // POST /api/coach/evaluations
  if (path === 'evaluations' && method === 'POST') {
    try {
      const body = await request.json();
      const { interneeId, rating, feedback, strengths, improvements } = body;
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
      return new Response(JSON.stringify({ message: "Evaluation created", evaluation }), { status: 201, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to create evaluation" }), { status: 500, headers });
    }
  }

  // GET /api/coach/cvs
  if (path === 'cvs' && method === 'GET') {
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
      return new Response(JSON.stringify(cvs), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch CVs" }), { status: 500, headers });
    }
  }

  // GET /api/coach/alerts
  if (path === 'alerts' && method === 'GET') {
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
      return new Response(JSON.stringify(logs), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch alerts" }), { status: 500, headers });
    }
  }

  // GET /api/coach/stats
  if (path === 'stats' && method === 'GET') {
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

      return new Response(JSON.stringify({
        totalInternees,
        completedTasks,
        totalLogs: logs.length,
      }), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch stats" }), { status: 500, headers });
    }
  }

  // POST /api/coach/complete
  if (path === 'complete' && method === 'POST') {
    try {
      const body = await request.json();
      const { interneeId } = body;
      
      // Create certificate
      const certificate = await prisma.certificate.create({
        data: {
          userId: parseInt(interneeId, 10),
          status: 'PENDING',
        },
      });
      return new Response(JSON.stringify({ message: "Internee completed", certificate }), { status: 201, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to complete internee" }), { status: 500, headers });
    }
  }

  return new Response(JSON.stringify({ error: "Endpoint not found" }), { status: 404, headers });
}