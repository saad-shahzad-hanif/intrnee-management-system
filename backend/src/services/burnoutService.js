const prisma = require("../prisma/client");

// Calculate burnout score based on recent mood and attendance
exports.calculateBurnoutScore = async (userId) => {
  try {
    const twoWeeksAgo = new Date();
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

    // Get logs from last 2 weeks
    const logs = await prisma.dailyLog.findMany({
      where: {
        userId,
        date: { gte: twoWeeksAgo },
      },
    });

    // Get attendance from last 2 weeks
    const attendance = await prisma.attendance.findMany({
      where: {
        userId,
        date: { gte: twoWeeksAgo },
      },
    });

    // Calculate score
    let score = 0;

    // Count mood impact (0-40 points)
    if (logs.length > 0) {
      const badCount = logs.filter((l) => l.mood === "BAD").length;
      const okCount = logs.filter((l) => l.mood === "OK").length;
      score += badCount * 20 + okCount * 5;
    }

    // Count attendance impact (0-40 points)
    if (attendance.length > 0) {
      const absentCount = attendance.filter((a) => a.status === "ABSENT").length;
      score += absentCount * 15;
    }

    // Add random variation (0-20 points) for demo
    score += Math.random() * 20;

    // Cap at 100
    score = Math.min(score, 100);

    return {
      score: Math.round(score),
      alert: score > 60,
      reasoning: generateBurnoutReasoning(score, logs, attendance),
    };
  } catch (error) {
    console.error("Calculate burnout error:", error);
    return { score: 0, alert: false, reasoning: "Error calculating score" };
  }
};

// Save burnout signal for a user
exports.recordBurnoutSignal = async (userId, weekOf) => {
  try {
    const burnoutData = await exports.calculateBurnoutScore(userId);

    const signal = await prisma.burnoutSignal.create({
      data: {
        userId,
        weekOf: new Date(weekOf),
        score: burnoutData.score,
        alert: burnoutData.alert,
        reasoning: burnoutData.reasoning,
      },
    });

    return signal;
  } catch (error) {
    console.error("Record burnout signal error:", error);
    throw error;
  }
};

function generateBurnoutReasoning(score, logs, attendance) {
  const factors = [];

  if (logs && logs.length > 0) {
    const badCount = logs.filter((l) => l.mood === "BAD").length;
    if (badCount > 2) factors.push(`${badCount} days with low mood`);
  }

  if (attendance && attendance.length > 0) {
    const absentCount = attendance.filter((a) => a.status === "ABSENT").length;
    if (absentCount > 1) factors.push(`${absentCount} days absent`);
  }

  if (score > 80) factors.push("Very high stress indicators");
  else if (score > 60) factors.push("Elevated stress levels");

  return factors.length > 0
    ? factors.join(". ")
    : "Normal stress levels detected";
}

// Get internee health score
exports.calculateHealthScore = async (userId) => {
  try {
    // Attendance percentage
    const allAttendance = await prisma.attendance.findMany({
      where: { userId },
    });

    const presentDays = allAttendance.filter((a) => a.status === "PRESENT").length;
    const attendancePercentage =
      allAttendance.length > 0 ? (presentDays / allAttendance.length) * 100 : 0;

    // Task completion percentage
    const allTasks = await prisma.task.findMany({
      where: { assignedTo: userId },
    });

    const completedTasks = allTasks.filter((t) => t.status === "DONE").length;
    const taskCompletion =
      allTasks.length > 0 ? (completedTasks / allTasks.length) * 100 : 0;

    // Evaluation average
    const evaluations = await prisma.evaluation.findMany({
      where: { interneeId: userId },
    });

    let evaluationScore = 0;
    if (evaluations.length > 0) {
      const avgScore =
        evaluations.reduce(
          (sum, e) => sum + (e.technical + e.communication + e.professionalism) / 3,
          0
        ) / evaluations.length;
      evaluationScore = Math.round((avgScore / 5) * 100);
    }

    // Burnout inverse (lower is better)
    let burnoutInverse = 100;
    const latestBurnout = await prisma.burnoutSignal.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    if (latestBurnout) {
      burnoutInverse = 100 - latestBurnout.score;
    }

    // Weighted health score
    const healthScore = Math.round(
      attendancePercentage * 0.3 +
        taskCompletion * 0.3 +
        evaluationScore * 0.25 +
        burnoutInverse * 0.15
    );

    return {
      health: Math.min(100, Math.max(0, healthScore)),
      attendance: Math.round(attendancePercentage),
      completion: Math.round(taskCompletion),
      evaluation: evaluationScore,
      burnout: latestBurnout ? latestBurnout.score : 0,
    };
  } catch (error) {
    console.error("Calculate health score error:", error);
    return {
      health: 0,
      attendance: 0,
      completion: 0,
      evaluation: 0,
      burnout: 0,
    };
  }
};
