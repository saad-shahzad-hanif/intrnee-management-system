// backend/src/routes/n8nRoutes.js
const express = require('express');
const router = express.Router();
const prisma = require('../prisma/client');
const axios = require('axios');

const N8N_SECRET = process.env.N8N_WEBHOOK_SECRET || 'internbridge-n8n-secret';

function checkSecret(req, res, next) {
  const secret = req.headers['x-n8n-secret'];
  if (secret !== N8N_SECRET) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
}

// ROUTE 1: n8n calls this after scoring a CV
router.post('/cv-result', checkSecret, async (req, res) => {
  try {
    const { interneeId, aiScore, aiReasoning } = req.body;
    if (!interneeId || aiScore === undefined) {
      return res.status(400).json({ error: 'interneeId and aiScore required' });
    }
    await prisma.cVRecord.updateMany({
      where: { userId: parseInt(interneeId) },
      data: { aiScore: parseFloat(aiScore), aiReasoning: String(aiReasoning || '') },
    });
    res.json({ success: true });
  } catch (error) {
    console.error('CV result error:', error.message);
    res.status(500).json({ error: 'Failed to save CV result' });
  }
});

// ROUTE 2: n8n calls this after burnout analysis
router.post('/burnout-result', checkSecret, async (req, res) => {
  try {
    const { interneeId, score, riskLevel, summary, signals, alert } = req.body;
    if (!interneeId || score === undefined) {
      return res.status(400).json({ error: 'interneeId and score required' });
    }
    const weekOf = new Date();
    weekOf.setUTCHours(0, 0, 0, 0);
    weekOf.setDate(weekOf.getDate() - weekOf.getDay());
    await prisma.burnoutSignal.create({
      data: {
        userId: parseInt(interneeId),
        weekOf,
        score: Math.min(100, Math.round(parseFloat(score) * 10)),
        alert: Boolean(alert),
        reasoning: (summary || '') + ' | Risk: ' + (riskLevel || '') + ' | Signals: ' + (Array.isArray(signals) ? signals.join(', ') : ''),
      },
    });
    res.json({ success: true });
  } catch (error) {
    console.error('Burnout result error:', error.message);
    res.status(500).json({ error: 'Failed to save burnout result' });
  }
});

// ROUTE 3: n8n fetches weekly logs from here
router.get('/logs/weekly-bundle', checkSecret, async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setUTCHours(0, 0, 0, 0);
    const internees = await prisma.user.findMany({
      where: { role: 'INTERNEE' },
      select: {
        id: true, name: true, email: true,
        dailyLogs: {
          where: { date: { gte: sevenDaysAgo } },
          select: { date: true, mood: true, text: true },
          orderBy: { date: 'asc' },
        },
      },
    });
    const supervisors = await prisma.user.findMany({ where: { role: 'UNIVERSITY' }, select: { email: true } });
    const supervisorEmail = supervisors[0]?.email || process.env.FALLBACK_SUPERVISOR_EMAIL || '';
    const bundle = internees.filter(i => i.dailyLogs.length > 0).map(i => ({
      id: i.id, name: i.name, email: i.email, supervisorEmail,
      logs: i.dailyLogs.map(l => ({ date: l.date.toISOString().slice(0, 10), mood: l.mood, text: l.text })),
    }));
    res.json({ internees: bundle });
  } catch (error) {
    console.error('Weekly bundle error:', error.message);
    res.status(500).json({ error: 'Failed to get weekly bundle' });
  }
});

async function triggerOnboardingEmail({ interneeName, interneeEmail, companyName, coachName, coachEmail, supervisorName, startDate }) {
  const n8nUrl = process.env.N8N_WEBHOOK_BASE;
  if (!n8nUrl) return;
  try {
    await axios.post(n8nUrl + '/webhook/onboarding', {
      interneeName, interneeEmail,
      companyName: companyName || 'Software House',
      coachName: coachName || 'Your Coach',
      coachEmail: coachEmail || '',
      supervisorName: supervisorName || 'University Supervisor',
      startDate: startDate || new Date().toLocaleDateString(),
    }, { timeout: 10000 });
  } catch (err) {
    console.error('Onboarding trigger failed (non-critical):', err.message);
  }
}

async function triggerCVRanking({ interneeId, candidateName, fileName }) {
  const n8nUrl = process.env.N8N_WEBHOOK_BASE;
  if (!n8nUrl) return;
  try {
    await axios.post(n8nUrl + '/webhook/cv-rank', {
      interneeId, candidateName: candidateName || 'Applicant',
      cvText: 'Candidate: ' + (candidateName || 'Applicant') + '. File: ' + (fileName || 'cv.pdf') + '. Software Engineering internship applicant. Please score this CV for a Pakistani software house internship.',
    }, { timeout: 60000 });
  } catch (err) {
    console.error('CV ranking trigger failed (non-critical):', err.message);
  }
}

module.exports = router;
module.exports.triggerOnboardingEmail = triggerOnboardingEmail;
module.exports.triggerCVRanking = triggerCVRanking;
