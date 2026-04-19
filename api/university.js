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

  // ==================== UNIVERSITY ROUTES ====================

  // GET /api/university/internees (public)
  if (pathStr === 'internees' && method === 'GET') {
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
      return res.json(internees);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch internees" });
    }
  }

  // All other routes require university role
  if (!user || user.role !== 'UNIVERSITY') {
    return res.status(403).json({ error: "University access required" });
  }

  // GET /api/university/attendance/report
  if (pathStr === 'attendance/report' && method === 'GET') {
    try {
      const { startDate, endDate, university: uniFilter } = req.query;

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

      return res.json(attendance);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch attendance report" });
    }
  }

  // GET /api/university/attendance/summary
  if (pathStr === 'attendance/summary' && method === 'GET') {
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

      return res.json(summary);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch attendance summary" });
    }
  }

  // GET /api/university/evaluations
  if (pathStr === 'evaluations' && method === 'GET') {
    try {
      const evaluations = await prisma.evaluation.findMany({
        include: {
          internee: { select: { id: true, name: true, email: true, university: true } },
          coach: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
      return res.json(evaluations);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch evaluations" });
    }
  }

  // GET /api/university/evaluations/summary
  if (pathStr === 'evaluations/summary' && method === 'GET') {
    try {
      const evaluations = await prisma.evaluation.findMany();
      
      const summary = {
        totalEvaluations: evaluations.length,
        averageRating: evaluations.length > 0 
          ? (evaluations.reduce((sum, e) => sum + e.rating, 0) / evaluations.length).toFixed(2)
          : 0,
      };

      return res.json(summary);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch evaluation summary" });
    }
  }

  // GET /api/university/certificates/pending
  if (pathStr === 'certificates/pending' && method === 'GET') {
    try {
      const certificates = await prisma.certificate.findMany({
        where: { status: 'PENDING' },
        include: {
          user: { select: { id: true, name: true, email: true, university: true } },
        },
      });
      return res.json(certificates);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch pending certificates" });
    }
  }

  // POST /api/university/certificates/:certificateId/approve
  if (pathStr.match(/^certificates\/\d+\/approve$/) && method === 'POST') {
    try {
      const certificateId = parseInt(pathStr.split('/')[1], 10);
      
      const certificate = await prisma.certificate.update({
        where: { id: certificateId },
        data: { status: 'APPROVED' },
      });

      return res.json({ message: "Certificate approved", certificate });
    } catch (error) {
      return res.status(500).json({ error: "Failed to approve certificate" });
    }
  }

  // GET /api/university/certificates
  if (pathStr === 'certificates' && method === 'GET') {
    try {
      const certificates = await prisma.certificate.findMany({
        where: { status: 'APPROVED' },
        include: {
          user: { select: { id: true, name: true, email: true, university: true } },
        },
        orderBy: { issuedAt: 'desc' },
      });
      return res.json(certificates);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch certificates" });
    }
  }

  // GET /api/university/alerts/burnout
  if (pathStr === 'alerts/burnout' && method === 'GET') {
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

      return res.json(alerts);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch burnout alerts" });
    }
  }

  // GET /api/university/clos
  if (pathStr === 'clos' && method === 'GET') {
    try {
      const clos = await prisma.cLO.findMany({
        orderBy: { createdAt: 'desc' },
      });
      return res.json(clos);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch CLOs" });
    }
  }

  // POST /api/university/clos
  if (pathStr === 'clos' && method === 'POST') {
    try {
      const { name, description, program } = req.body;

      if (!name) {
        return res.status(400).json({ error: "name is required" });
      }

      const clo = await prisma.cLO.create({
        data: { name, description, program },
      });

      return res.status(201).json(clo);
    } catch (error) {
      return res.status(500).json({ error: "Failed to create CLO" });
    }
  }

  // GET /api/university/coach-ratings
  if (pathStr === 'coach-ratings' && method === 'GET') {
    try {
      const ratings = await prisma.coachRating.findMany({
        include: {
          coach: { select: { id: true, name: true, email: true, organization: true } },
          internee: { select: { id: true, name: true, email: true, university: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
      return res.json(ratings);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch coach ratings" });
    }
  }

  // GET /api/university/coach-ratings/summary
  if (pathStr === 'coach-ratings/summary' && method === 'GET') {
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

      return res.json(summary);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch coach rating summary" });
    }
  }

  return res.status(404).json({ error: "Endpoint not found" });
}