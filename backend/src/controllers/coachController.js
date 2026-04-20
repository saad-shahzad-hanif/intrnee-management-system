const prisma = require("../prisma/client");
const SCORE_MIN = 1;
const SCORE_MAX = 5;

// ==================== INTERNEE MANAGEMENT ====================

exports.getInternees = async (req, res) => {
  try {
    const internees = await prisma.user.findMany({
      where: { role: "INTERNEE" },
      select: {
        id: true,
        name: true,
        email: true,
        company: true,
        createdAt: true,
      },
      orderBy: { name: "asc" },
    });

    res.json(internees);
  } catch (error) {
    console.error("Get internees error:", error);
    res.status(500).json({ error: "Failed to fetch internees" });
  }
};

exports.getInterneeDetails = async (req, res) => {
  try {
    const { interneeId } = req.params;

    const internee = await prisma.user.findFirst({
      where: { id: parseInt(interneeId, 10), role: "INTERNEE" },
      select: {
        id: true,
        name: true,
        email: true,
        company: true,
        createdAt: true,
        assignedTasks: { select: { id: true, title: true, status: true } },
        dailyLogs: {
          take: 10,
          orderBy: { date: "desc" },
        },
        attendanceRecords: {
          orderBy: { date: "desc" },
        },
        cvRecords: true,
        weeklyReports: { take: 5, orderBy: { weekOf: "desc" } },
      },
    });

    if (!internee) {
      return res.status(404).json({ error: "Internee not found" });
    }

    res.json(internee);
  } catch (error) {
    console.error("Get internee details error:", error);
    res.status(500).json({ error: "Failed to fetch internee details" });
  }
};

// ==================== TASK MANAGEMENT ====================

exports.assignTask = async (req, res) => {
  try {
    const coachId = req.user.id;
    const { title, description, assignedToId, dueDate } = req.body;

    if (!title || !assignedToId) {
      return res.status(400).json({ error: "title and assignedToId are required" });
    }

    // Verify internee exists
    const internee = await prisma.user.findFirst({
      where: { id: parseInt(assignedToId, 10), role: "INTERNEE" },
    });

    if (!internee) {
      return res.status(404).json({ error: "Internee not found" });
    }

    const task = await prisma.task.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        assignedTo: parseInt(assignedToId),
        createdBy: coachId,
        dueDate: dueDate ? new Date(dueDate) : null,
      },
    });

    res.status(201).json(task);
  } catch (error) {
    console.error("Assign task error:", error);
    res.status(500).json({ error: "Failed to assign task" });
  }
};

exports.getAssignedTasks = async (req, res) => {
  try {
    const coachId = req.user.id;

    const tasks = await prisma.task.findMany({
      where: { createdBy: coachId },
      include: {
        assignee: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(tasks);
  } catch (error) {
    console.error("Get assigned tasks error:", error);
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
};

// ==================== DAILY LOG REVIEW ====================

exports.getInterneeLogsForReview = async (req, res) => {
  try {
    const { interneeId } = req.params;
    const { startDate, endDate } = req.query;

    const whereClause = { userId: parseInt(interneeId) };

    if (startDate && endDate) {
      whereClause.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    const logs = await prisma.dailyLog.findMany({
      where: whereClause,
      orderBy: { date: "desc" },
    });

    res.json(logs);
  } catch (error) {
    console.error("Get internee logs error:", error);
    res.status(500).json({ error: "Failed to fetch internee logs" });
  }
};

exports.submitFeedbackOnLog = async (req, res) => {
  try {
    const logId = parseInt(req.params.logId || req.body.logId, 10);
    const { feedback, responseTimeHours } = req.body;

    if (Number.isNaN(logId) || !feedback) {
      return res.status(400).json({ error: "logId and feedback are required" });
    }

    const log = await prisma.dailyLog.update({
      where: { id: logId },
      data: {
        coachFeedback: feedback,
        responseTimeHours: responseTimeHours || null,
      },
    });

    res.json(log);
  } catch (error) {
    console.error("Submit feedback error:", error);
    res.status(500).json({ error: "Failed to submit feedback" });
  }
};

// ==================== EVALUATIONS ====================

exports.submitEvaluation = async (req, res) => {
  try {
    const coachId = req.user.id;
    const { interneeId, month, technical, communication, professionalism, notes } = req.body;

    if (!interneeId || !month || !technical || !communication || !professionalism) {
      return res.status(400).json({
        error: "interneeId, month, technical, communication, professionalism are required",
      });
    }

    // Validate scores are 1-5
    const scores = [technical, communication, professionalism].map((score) => Number(score));
    if (scores.some((score) => Number.isNaN(score) || score < SCORE_MIN || score > SCORE_MAX)) {
      return res.status(400).json({ error: "Scores must be numbers between 1 and 5" });
    }

    const evaluation = await prisma.evaluation.create({
      data: {
        interneeId: parseInt(interneeId),
        coachId,
        month: new Date(month),
        technical: parseInt(technical, 10),
        communication: parseInt(communication, 10),
        professionalism: parseInt(professionalism, 10),
        notes: notes || null,
      },
    });

    res.status(201).json(evaluation);
  } catch (error) {
    console.error("Submit evaluation error:", error);
    res.status(500).json({ error: "Failed to submit evaluation" });
  }
};

exports.getEvaluationsGiven = async (req, res) => {
  try {
    const coachId = req.user.id;

    const evaluations = await prisma.evaluation.findMany({
      where: { coachId },
      include: {
        internee: { select: { id: true, name: true, email: true } },
      },
      orderBy: { month: "desc" },
    });

    res.json(evaluations);
  } catch (error) {
    console.error("Get evaluations error:", error);
    res.status(500).json({ error: "Failed to fetch evaluations" });
  }
};

// ==================== CV MANAGEMENT ====================

exports.getInterneeCV = async (req, res) => {
  try {
    const { interneeId } = req.params;

    const cv = await prisma.cVRecord.findUnique({
      where: { userId: parseInt(interneeId) },
    });

    if (!cv) {
      return res.status(404).json({ error: "CV not found for this internee" });
    }

    res.json(cv);
  } catch (error) {
    console.error("Get internee CV error:", error);
    res.status(500).json({ error: "Failed to fetch CV" });
  }
};

exports.getAllInterneesCVs = async (req, res) => {
  try {
    const cvs = await prisma.cVRecord.findMany({
      include: {
        user: { select: { id: true, name: true, email: true, company: true } },
      },
      orderBy: { uploadedAt: "desc" },
    });

    res.json(cvs);
  } catch (error) {
    console.error("Get all CVs error:", error);
    res.status(500).json({ error: "Failed to fetch CVs" });
  }
};

// ==================== BURNOUT MONITORING ====================

exports.getBurnoutAlerts = async (req, res) => {
  try {
    const alerts = await prisma.burnoutSignal.findMany({
      where: { alert: true },
      include: {
        user: { select: { id: true, name: true, email: true, company: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(alerts);
  } catch (error) {
    console.error("Get burnout alerts error:", error);
    res.status(500).json({ error: "Failed to fetch burnout alerts" });
  }
};

exports.getInterneeStats = async (req, res) => {
  try {
    const { interneeId } = req.params;
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 3); // Last 3 months

    const [logs, attendance, evaluations, latestBurnout] = await Promise.all([
      prisma.dailyLog.findMany({
        where: {
          userId: parseInt(interneeId),
          date: { gte: startDate },
        },
      }),
      prisma.attendance.findMany({
        where: {
          userId: parseInt(interneeId),
          date: { gte: startDate },
        },
      }),
      prisma.evaluation.findMany({
        where: { interneeId: parseInt(interneeId) },
        orderBy: { month: "desc" },
      }),
      prisma.burnoutSignal.findFirst({
        where: { userId: parseInt(interneeId) },
        orderBy: { weekOf: "desc" },
      }),
    ]);

    const presentDays = attendance.filter((a) => a.status === "PRESENT").length;
    const attendancePercentage =
      attendance.length > 0 ? Math.round((presentDays / attendance.length) * 100) : 0;

    const goodMood = logs.filter((l) => l.mood === "GOOD").length;
    const okMood = logs.filter((l) => l.mood === "OK").length;
    const badMood = logs.filter((l) => l.mood === "BAD").length;

    res.json({
      attendance: { total: attendance.length, present: presentDays, percentage: attendancePercentage },
      mood: { good: goodMood, ok: okMood, bad: badMood, total: logs.length },
      evaluationCount: evaluations.length,
      latestBurnout: latestBurnout || null,
    });
  } catch (error) {
    console.error("Get internee stats error:", error);
    res.status(500).json({ error: "Failed to fetch internee stats" });
  }
};

// ==================== CERTIFICATE MARKING ====================

exports.markInternshipComplete = async (req, res) => {
  try {
    const interneeId = parseInt(req.params.interneeId || req.body.interneeId, 10);
    const { company, durationLabel, cloIds, finalScore } = req.body;

    if (Number.isNaN(interneeId) || !company || !durationLabel) {
      return res.status(400).json({
        error: "interneeId, company, durationLabel are required",
      });
    }

    const certificate = await prisma.certificate.create({
      data: {
        interneeId,
        company: company.trim(),
        durationLabel: durationLabel.trim(),
        cloIds: cloIds ? JSON.stringify(cloIds) : null,
        finalScore: finalScore ? parseFloat(finalScore) : null,
        issuedAt: new Date(),
      },
    });

    res.status(201).json(certificate);
  } catch (error) {
    console.error("Mark internship complete error:", error);
    res.status(500).json({ error: "Failed to mark internship complete" });
  }
};
