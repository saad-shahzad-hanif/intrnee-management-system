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
  const path = url.pathname.replace('/api/university/', '');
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

  // ==================== UNIVERSITY ROUTES ====================

  // GET /api/university/internees (public)
  if (path === 'internees' && method === 'GET') {
    try {
      const internees = await prisma.user.findMany({
        where: { role: 'INTERNEE' },
        select: {
          id: true,
          name: true,
          email: true,
          university: true,
          program: true,
          createdAt: true,
        },
      });
      return new Response(JSON.stringify(internees), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch internees" }), { status: 500, headers });
    }
  }

  // All other routes require university role
  if (!user || user.role !== 'UNIVERSITY') {
    return new Response(JSON.stringify({ error: "University access required" }), { status: 403, headers });
  }

  // GET /api/university/attendance/report
  if (path === 'attendance/report' && method === 'GET') {
    try {
      const { startDate, endDate, university: uniFilter } = Object.fromEntries(url.searchParams);

      const whereClause = {};
      
      if (startDate && endDate) {
        whereClause.date = {
          gte: new Date(startDate),
          lte: new Date(endDate),
        };
      }

      if (uniFilter) {
        whereClause.user = { university: uniFilter };
      }

      const attendance = await prisma.attendance.findMany({
        where: whereClause,
        include: {
          user: { select: { id: true, name: true, email: true, university: true } },
        },
        orderBy: { date: 'desc' },
      });

      return new Response(JSON.stringify(attendance), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch attendance report" }), { status: 500, headers });
    }
  }

  // GET /api/university/attendance/summary
  if (path === 'attendance/summary' && method === 'GET') {
    try {
      const internees = await prisma.user.findMany({
        where: { role: 'INTERNEE' },
        include: {
          attendance: true,
        },
      });

      const summary = internees.map(internee => {
        const total = internee.attendance.length;
        const present = internee.attendance.filter(a => a.status === 'PRESENT').length;
        return {
          interneeId: internee.id,
          name: internee.name,
          university: internee.university,
          totalDays: total,
          presentDays: present,
          attendanceRate: total > 0 ? ((present / total) * 100).toFixed(2) : 0,
        };
      });

      return new Response(JSON.stringify(summary), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch attendance summary" }), { status: 500, headers });
    }
  }

  // GET /api/university/evaluations
  if (path === 'evaluations' && method === 'GET') {
    try {
      const evaluations = await prisma.evaluation.findMany({
        include: {
          internee: { select: { id: true, name: true, email: true, university: true } },
          coach: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
      return new Response(JSON.stringify(evaluations), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch evaluations" }), { status: 500, headers });
    }
  }

  // GET /api/university/evaluations/summary
  if (path === 'evaluations/summary' && method === 'GET') {
    try {
      const evaluations = await prisma.evaluation.findMany();
      
      const summary = {
        totalEvaluations: evaluations.length,
        averageRating: evaluations.length > 0 
          ? (evaluations.reduce((sum, e) => sum + e.rating, 0) / evaluations.length).toFixed(2)
          : 0,
      };

      return new Response(JSON.stringify(summary), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch evaluation summary" }), { status: 500, headers });
    }
  }

  // GET /api/university/certificates/pending
  if (path === 'certificates/pending' && method === 'GET') {
    try {
      const certificates = await prisma.certificate.findMany({
        where: { status: 'PENDING' },
        include: {
          user: { select: { id: true, name: true, email: true, university: true } },
        },
      });
      return new Response(JSON.stringify(certificates), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch pending certificates" }), { status: 500, headers });
    }
  }

  // POST /api/university/certificates/:certificateId/approve
  if (path.match(/^certificates\/\d+\/approve$/) && method === 'POST') {
    try {
      const certificateId = parseInt(path.split('/')[1], 10);
      
      const certificate = await prisma.certificate.update({
        where: { id: certificateId },
        data: { status: 'APPROVED' },
      });

      return new Response(JSON.stringify({ message: "Certificate approved", certificate }), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to approve certificate" }), { status: 500, headers });
    }
  }

  // GET /api/university/certificates
  if (path === 'certificates' && method === 'GET') {
    try {
      const certificates = await prisma.certificate.findMany({
        where: { status: 'APPROVED' },
        include: {
          user: { select: { id: true, name: true, email: true, university: true } },
        },
        orderBy: { issuedAt: 'desc' },
      });
      return new Response(JSON.stringify(certificates), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch certificates" }), { status: 500, headers });
    }
  }

  // GET /api/university/alerts/burnout
  if (path === 'alerts/burnout' && method === 'GET') {
    try {
      const internees = await prisma.user.findMany({
        where: { role: 'INTERNEE' },
        include: {
          dailyLogs: {
            where: {
              date: { gte: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) }
            },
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
            university: internee.university,
            badMoodDays: badMoodCount,
          });
        }
      }

      return new Response(JSON.stringify(alerts), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch burnout alerts" }), { status: 500, headers });
    }
  }

  // GET /api/university/clos
  if (path === 'clos' && method === 'GET') {
    try {
      const clos = await prisma.cLO.findMany({
        orderBy: { createdAt: 'desc' },
      });
      return new Response(JSON.stringify(clos), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch CLOs" }), { status: 500, headers });
    }
  }

  // POST /api/university/clos
  if (path === 'clos' && method === 'POST') {
    try {
      const body = await request.json();
      const { name, description, program } = body;

      if (!name) {
        return new Response(JSON.stringify({ error: "name is required" }), { status: 400, headers });
      }

      const clo = await prisma.cLO.create({
        data: { name, description, program },
      });

      return new Response(JSON.stringify(clo), { status: 201, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to create CLO" }), { status: 500, headers });
    }
  }

  // GET /api/university/coach-ratings
  if (path === 'coach-ratings' && method === 'GET') {
    try {
      const ratings = await prisma.coachRating.findMany({
        include: {
          coach: { select: { id: true, name: true, email: true, organization: true } },
          internee: { select: { id: true, name: true, email: true, university: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
      return new Response(JSON.stringify(ratings), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch coach ratings" }), { status: 500, headers });
    }
  }

  // GET /api/university/coach-ratings/summary
  if (path === 'coach-ratings/summary' && method === 'GET') {
    try {
      const coaches = await prisma.user.findMany({
        where: { role: 'COACH' },
        include: {
          ratings: true,
        },
      });

      const summary = coaches.map(coach => ({
        coachId: coach.id,
        name: coach.name,
        totalRatings: coach.ratings.length,
        averageRating: coach.ratings.length > 0
          ? (coach.ratings.reduce((sum, r) => sum + r.rating, 0) / coach.ratings.length).toFixed(2)
          : 0,
      }));

      return new Response(JSON.stringify(summary), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to fetch coach rating summary" }), { status: 500, headers });
    }
  }

  return new Response(JSON.stringify({ error: "Endpoint not found" }), { status: 404, headers });
}