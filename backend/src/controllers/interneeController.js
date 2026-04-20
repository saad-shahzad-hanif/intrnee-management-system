const prisma = require("../prisma/client");
const TASK_STATUSES = ["TODO", "IN_PROGRESS", "DONE"];
const MOODS = ["GOOD", "OK", "BAD"];
const ATTENDANCE_STATUSES = ["PRESENT", "ABSENT"];

// ==================== DAILY LOGS ====================

exports.createDailyLog = async (req, res) => {
  try {
    const userId = req.user.id;
    const { date, mood, text } = req.body;

    if (!date || !mood || !text) {
      return res.status(400).json({ error: "date, mood, and text are required" });
    }

    if (!MOODS.includes(mood)) {
      return res.status(400).json({ error: "mood must be GOOD, OK, or BAD" });
    }

    const logDate = new Date(date);
    logDate.setUTCHours(0, 0, 0, 0);

    const log = await prisma.dailyLog.upsert({
      where: { userId_date: { userId, date: logDate } },
      update: { mood, text },
      create: { userId, date: logDate, mood, text },
    });

    res.status(201).json(log);
  } catch (error) {
    console.error("Create daily log error:", error);
    res.status(500).json({ error: "Failed to create daily log" });
  }
};

// Legacy endpoint for backward compatibility
exports.addLog = async (req, res) => {
  try {
    const userId = req.user.id;
    const { text } = req.body;

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const log = await prisma.dailyLog.upsert({
      where: { userId_date: { userId, date: today } },
      update: { text },
      create: {
        userId,
        date: today,
        mood: "OK",
        text,
      },
    });

    res.json({ message: "Log added", log });
  } catch (error) {
    console.error("Add log error:", error);
    res.status(500).json({ error: "Failed to add log" });
  }
};

exports.getDailyLogs = async (req, res) => {
  try {
    const userId = req.user.id;
    const { startDate, endDate } = req.query;

    const whereClause = { userId };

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
    console.error("Get daily logs error:", error);
    res.status(500).json({ error: "Failed to fetch daily logs" });
  }
};

exports.addCoachFeedback = async (req, res) => {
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
    console.error("Add coach feedback error:", error);
    res.status(500).json({ error: "Failed to add feedback" });
  }
};

// ==================== TASKS ====================

exports.getTasks = async (req, res) => {
  try {
    const userId = req.user.id;

    const tasks = await prisma.task.findMany({
      where: { assignedTo: userId },
      include: { creator: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
    });

    res.json(tasks);
  } catch (error) {
    console.error("Get tasks error:", error);
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
};

exports.updateTaskStatus = async (req, res) => {
  try {
    const taskId = parseInt(req.params.taskId || req.body.taskId, 10);
    const { status } = req.body;
    const userId = req.user.id;

    if (Number.isNaN(taskId) || !status || !TASK_STATUSES.includes(status)) {
      return res.status(400).json({ error: "Valid taskId and status are required" });
    }

    const task = await prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task || task.assignedTo !== userId) {
      return res.status(403).json({ error: "Task not found or not assigned to you" });
    }

    const updated = await prisma.task.update({
      where: { id: taskId },
      data: { status },
    });

    res.json(updated);
  } catch (error) {
    console.error("Update task error:", error);
    res.status(500).json({ error: "Failed to update task" });
  }
};

// ==================== ATTENDANCE ====================

exports.checkInGPS = async (req, res) => {
  try {
    const userId = req.user.id;
    const { date, status, latitude, longitude, locationLabel } = req.body;

    if (!date || !status || !ATTENDANCE_STATUSES.includes(status)) {
      return res.status(400).json({ error: "Valid date and status are required" });
    }

    const attendanceDate = new Date(date);
    attendanceDate.setUTCHours(0, 0, 0, 0);

    const attendance = await prisma.attendance.upsert({
      where: { userId_date: { userId, date: attendanceDate } },
      update: { status, latitude: latitude ?? null, longitude: longitude ?? null, locationLabel: locationLabel ?? null },
      create: {
        userId,
        date: attendanceDate,
        status,
        latitude: latitude ?? null,
        longitude: longitude ?? null,
        locationLabel: locationLabel ?? null,
        method: "GPS_SIM",
      },
    });

    res.status(201).json(attendance);
  } catch (error) {
    console.error("Check-in error:", error);
    res.status(500).json({ error: "Failed to record attendance" });
  }
};

exports.getAttendanceRecords = async (req, res) => {
  try {
    const userId = req.user.id;
    const { startDate, endDate } = req.query;

    const whereClause = { userId };

    if (startDate && endDate) {
      whereClause.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    const records = await prisma.attendance.findMany({
      where: whereClause,
      orderBy: { date: "desc" },
    });

    res.json(records);
  } catch (error) {
    console.error("Get attendance error:", error);
    res.status(500).json({ error: "Failed to fetch attendance" });
  }
};

// ==================== WEEKLY REPORTS ====================

exports.submitWeeklyReport = async (req, res) => {
  try {
    const userId = req.user.id;
    const { weekOf, accomplishments, blockers, nextSteps } = req.body;

    if (!weekOf || !accomplishments) {
      return res.status(400).json({ error: "weekOf and accomplishments are required" });
    }

    const weekDate = new Date(weekOf);
    weekDate.setUTCHours(0, 0, 0, 0);

    const report = await prisma.weeklyReport.upsert({
      where: { userId_weekOf: { userId, weekOf: weekDate } },
      update: { accomplishments, blockers, nextSteps },
      create: {
        userId,
        weekOf: weekDate,
        accomplishments,
        blockers,
        nextSteps,
      },
    });

    res.status(201).json(report);
  } catch (error) {
    console.error("Submit weekly report error:", error);
    res.status(500).json({ error: "Failed to submit weekly report" });
  }
};

exports.getWeeklyReports = async (req, res) => {
  try {
    const userId = req.user.id;

    const reports = await prisma.weeklyReport.findMany({
      where: { userId },
      orderBy: { weekOf: "desc" },
    });

    res.json(reports);
  } catch (error) {
    console.error("Get weekly reports error:", error);
    res.status(500).json({ error: "Failed to fetch weekly reports" });
  }
};

// ==================== CV RECORDS ====================

exports.uploadCV = async (req, res) => {
  try {
    const userId = req.user.id;
    const { fileName, fileSize, dataUrl } = req.body;

    console.log('Upload CV request:', { userId, fileName, fileSize, hasDataUrl: !!dataUrl });

    if (!fileName || !fileSize) {
      return res.status(400).json({ error: "fileName and fileSize are required" });
    }

    // Validate file size (max 5MB)
    if (fileSize > 5 * 1024 * 1024) {
      return res.status(400).json({ error: "File size must be less than 5MB" });
    }

    // Calculate AI score and reasoning (simulated)
    const aiScore = Math.floor(60 + Math.random() * 41); // 60-100
    const reasoningPool = [
      'Relevant tools and projects; would benefit from stronger measurable impact.',
      'Good structure and clarity; add more outcomes and leadership signals.',
      'Strong fundamentals; highlight collaboration and delivery timelines.',
      'Clear project focus; consider adding testing and production experience.',
    ];
    const aiReasoning = reasoningPool[Math.floor(Math.random() * reasoningPool.length)];

    // Store the file URL (in a real app, this would be an S3/cloud storage URL)
    // Store the full data URL so the frontend can download the uploaded file.
    // This is a JSON-based MVP approach (not recommended for very large files).
    let fileUrl = null;
    if (dataUrl) {
      // Ensure it's a string and limit size
      fileUrl = String(dataUrl).substring(0, 5000000); // Limit to 5MB
    }

    console.log('Creating CV record...');
    const cvRecord = await prisma.cVRecord.upsert({
      where: { userId },
      update: { fileName, fileSize, fileUrl, aiScore, aiReasoning, uploadedAt: new Date() },
      create: { userId, fileName, fileSize, fileUrl, aiScore, aiReasoning },
    });

    console.log('CV record created:', cvRecord.id);
    res.status(201).json(cvRecord);
  } catch (error) {
    console.error("Upload CV error:", error);
    res.status(500).json({ error: "Failed to upload CV: " + error.message });
  }
};

exports.getCV = async (req, res) => {
  try {
    const userId = req.user.id;

    const cvRecord = await prisma.cVRecord.findUnique({
      where: { userId },
    });

    if (!cvRecord) {
      return res.status(404).json({ error: "CV not found" });
    }

    res.json(cvRecord);
  } catch (error) {
    console.error("Get CV error:", error);
    res.status(500).json({ error: "Failed to fetch CV" });
  }
};

// ==================== COACH RATINGS ====================

exports.submitCoachRating = async (req, res) => {
  try {
    const interneeId = req.user.id;
    const { coachId, rating, comment } = req.body;

    if (!coachId || !rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: "Valid coachId and rating (1-5) are required" });
    }

    const coachRating = await prisma.coachRating.create({
      data: {
        interneeId,
        coachId: parseInt(coachId),
        rating: parseInt(rating),
        comment: comment || null,
      },
    });

    res.status(201).json(coachRating);
  } catch (error) {
    console.error("Submit coach rating error:", error);
    res.status(500).json({ error: "Failed to submit coach rating" });
  }
};

// ==================== CERTIFICATES (INTERNEE) ====================

exports.getMyCertificate = async (req, res) => {
  try {
    const interneeId = req.user.id;

    const cert = await prisma.certificate.findFirst({
      where: { interneeId },
      orderBy: { issuedAt: "desc" },
    });

    if (!cert) {
      return res.status(404).json({ error: "Certificate not found" });
    }

    let cloIds = [];
    try {
      cloIds = cert.cloIds ? JSON.parse(cert.cloIds) : [];
      if (!Array.isArray(cloIds)) cloIds = [];
    } catch {
      cloIds = [];
    }

    res.json({
      id: cert.id,
      userId: cert.interneeId,
      company: cert.company,
      durationLabel: cert.durationLabel,
      cloIds,
      finalScore: cert.finalScore ?? 0,
      issuedAt: cert.issuedAt,
      approvedByUniversity: cert.approvedAt != null,
    });
  } catch (error) {
    console.error("Get my certificate error:", error);
    res.status(500).json({ error: "Failed to fetch certificate" });
  }
};
