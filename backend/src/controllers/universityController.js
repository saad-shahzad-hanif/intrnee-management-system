const prisma = require("../prisma/client");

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

// ==================== ATTENDANCE REPORTING ====================

exports.getAttendanceReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const whereClause = {};
    if (startDate && endDate) {
      whereClause.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    const attendance = await prisma.attendance.findMany({
      where: whereClause,
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { date: "desc" },
    });

    res.json(attendance);
  } catch (error) {
    console.error("Get attendance report error:", error);
    res.status(500).json({ error: "Failed to fetch attendance report" });
  }
};

exports.getAttendanceSummary = async (req, res) => {
  try {
    const internees = await prisma.user.findMany({
      where: { role: "INTERNEE" },
      select: { id: true, name: true },
    });

    const summaries = await Promise.all(
      internees.map(async (internee) => {
        const records = await prisma.attendance.findMany({
          where: { userId: internee.id },
        });

        const present = records.filter((r) => r.status === "PRESENT").length;
        const percentage = records.length > 0 ? Math.round((present / records.length) * 100) : 0;

        return {
          interneeId: internee.id,
          interneeName: internee.name,
          totalDays: records.length,
          presentDays: present,
          percentage,
        };
      })
    );

    res.json(summaries);
  } catch (error) {
    console.error("Get attendance summary error:", error);
    res.status(500).json({ error: "Failed to fetch attendance summary" });
  }
};

// ==================== EVALUATIONS ====================

exports.getEvaluations = async (req, res) => {
  try {
    const { interneeId, month } = req.query;

    const whereClause = {};
    if (interneeId) whereClause.interneeId = parseInt(interneeId);
    if (month) {
      const monthDate = new Date(month);
      const nextMonth = new Date(monthDate);
      nextMonth.setMonth(nextMonth.getMonth() + 1);

      whereClause.month = {
        gte: monthDate,
        lt: nextMonth,
      };
    }

    const evaluations = await prisma.evaluation.findMany({
      where: whereClause,
      include: {
        internee: { select: { id: true, name: true, email: true } },
        coach: { select: { id: true, name: true, email: true } },
      },
      orderBy: { month: "desc" },
    });

    res.json(evaluations);
  } catch (error) {
    console.error("Get evaluations error:", error);
    res.status(500).json({ error: "Failed to fetch evaluations" });
  }
};

exports.getEvaluationSummary = async (req, res) => {
  try {
    const internees = await prisma.user.findMany({
      where: { role: "INTERNEE" },
      select: { id: true, name: true },
    });

    const summaries = await Promise.all(
      internees.map(async (internee) => {
        const evals = await prisma.evaluation.findMany({
          where: { interneeId: internee.id },
        });

        if (evals.length === 0) {
          return {
            interneeId: internee.id,
            interneeName: internee.name,
            evaluationCount: 0,
            avgTechnical: 0,
            avgCommunication: 0,
            avgProfessionalism: 0,
          };
        }

        const avgTechnical = (
          evals.reduce((sum, e) => sum + e.technical, 0) / evals.length
        ).toFixed(1);
        const avgCommunication = (
          evals.reduce((sum, e) => sum + e.communication, 0) / evals.length
        ).toFixed(1);
        const avgProfessionalism = (
          evals.reduce((sum, e) => sum + e.professionalism, 0) / evals.length
        ).toFixed(1);

        return {
          interneeId: internee.id,
          interneeName: internee.name,
          evaluationCount: evals.length,
          avgTechnical: parseFloat(avgTechnical),
          avgCommunication: parseFloat(avgCommunication),
          avgProfessionalism: parseFloat(avgProfessionalism),
        };
      })
    );

    res.json(summaries);
  } catch (error) {
    console.error("Get evaluation summary error:", error);
    res.status(500).json({ error: "Failed to fetch evaluation summary" });
  }
};

// ==================== CERTIFICATES ====================

exports.getPendingCertificates = async (req, res) => {
  try {
    const certificates = await prisma.certificate.findMany({
      where: { issuedAt: { not: null }, approvedAt: null },
      include: {
        internee: { select: { id: true, name: true, email: true, company: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(certificates);
  } catch (error) {
    console.error("Get pending certificates error:", error);
    res.status(500).json({ error: "Failed to fetch pending certificates" });
  }
};

exports.approveCertificate = async (req, res) => {
  try {
    const universityId = req.user.id;
    const { certificateId } = req.params;
    const parsedCertificateId = parseInt(certificateId, 10);

    if (Number.isNaN(parsedCertificateId)) {
      return res.status(400).json({ error: "certificateId must be a number" });
    }

    const certificate = await prisma.certificate.update({
      where: { id: parsedCertificateId },
      data: {
        approvedByUniversityId: universityId,
        approvedAt: new Date(),
      },
    });

    res.json(certificate);
  } catch (error) {
    console.error("Approve certificate error:", error);
    res.status(500).json({ error: "Failed to approve certificate" });
  }
};

exports.getIssuedCertificates = async (req, res) => {
  try {
    const certificates = await prisma.certificate.findMany({
      where: { issuedAt: { not: null }, approvedAt: { not: null } },
      include: {
        internee: { select: { id: true, name: true, email: true } },
        approvedBy: { select: { id: true, name: true } },
      },
      orderBy: { issuedAt: "desc" },
    });

    res.json(certificates);
  } catch (error) {
    console.error("Get issued certificates error:", error);
    res.status(500).json({ error: "Failed to fetch issued certificates" });
  }
};

// ==================== CV RECORDS ====================

exports.getAllCVs = async (req, res) => {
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

exports.getInterneeCV = async (req, res) => {
  try {
    const { interneeId } = req.params;

    const cv = await prisma.cVRecord.findUnique({
      where: { userId: parseInt(interneeId) },
      include: {
        user: { select: { id: true, name: true, email: true, company: true } },
      },
    });

    if (!cv) {
      return res.status(404).json({ error: "CV not found" });
    }

    res.json(cv);
  } catch (error) {
    console.error("Get CV error:", error);
    res.status(500).json({ error: "Failed to fetch CV" });
  }
};

// ==================== BURNOUT ALERTS ====================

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

// ==================== CLO/PLO MANAGEMENT ====================

exports.getCLOs = async (req, res) => {
  try {
    const clos = await prisma.cLO.findMany({
      orderBy: { title: "asc" },
    });

    res.json(clos);
  } catch (error) {
    console.error("Get CLOs error:", error);
    res.status(500).json({ error: "Failed to fetch CLOs" });
  }
};

exports.createCLO = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title) {
      return res.status(400).json({ error: "title is required" });
    }

    const clo = await prisma.cLO.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
      },
    });

    res.status(201).json(clo);
  } catch (error) {
    console.error("Create CLO error:", error);
    res.status(500).json({ error: "Failed to create CLO" });
  }
};

// ==================== COACH RATINGS ====================

exports.getCoachRatings = async (req, res) => {
  try {
    const ratings = await prisma.coachRating.findMany({
      include: {
        internee: { select: { id: true, name: true } },
        coach: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(ratings);
  } catch (error) {
    console.error("Get coach ratings error:", error);
    res.status(500).json({ error: "Failed to fetch coach ratings" });
  }
};

exports.getCoachRatingSummary = async (req, res) => {
  try {
    const coaches = await prisma.user.findMany({
      where: { role: "COACH" },
      select: { id: true, name: true },
    });

    const summaries = await Promise.all(
      coaches.map(async (coach) => {
        const ratings = await prisma.coachRating.findMany({
          where: { coachId: coach.id },
        });

        const avgRating =
          ratings.length > 0
            ? (ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length).toFixed(1)
            : 0;

        return {
          coachId: coach.id,
          coachName: coach.name,
          ratingCount: ratings.length,
          averageRating: parseFloat(avgRating),
        };
      })
    );

    res.json(summaries);
  } catch (error) {
    console.error("Get coach rating summary error:", error);
    res.status(500).json({ error: "Failed to fetch coach rating summary" });
  }
};
