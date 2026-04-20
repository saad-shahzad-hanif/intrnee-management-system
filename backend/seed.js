const { PrismaClient } = require("./generated/prisma");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

async function main() {
  console.log("Starting database seed...");

  try {
    // First, just try to create a user to test the connection
    const user1 = await prisma.user.create({
      data: {
        name: "Ahmed Ali",
        email: "ahmed@example.com",
        password: await bcrypt.hash("password123", 10),
        role: "INTERNEE",
        company: "Tech Corp",
      },
    });

    console.log("✅ Created user:", user1.email);

    // Create more users
    const user2 = await prisma.user.create({
      data: {
        name: "Coach Muhammad",
        email: "coach@example.com",
        password: await bcrypt.hash("password123", 10),
        role: "COACH",
      },
    });

    console.log("✅ Created user:", user2.email);

    const user3 = await prisma.user.create({
      data: {
        name: "Dr. Fatima (University)",
        email: "university@example.com",
        password: await bcrypt.hash("password123", 10),
        role: "UNIVERSITY",
        university: "Tech University",
      },
    });

    console.log("✅ Created user:", user3.email);

    // Create a task
    const task = await prisma.task.create({
      data: {
        title: "Complete onboarding",
        description: "Finish all onboarding tasks",
        assignedTo: user1.id,
        createdBy: user2.id,
        status: "IN_PROGRESS",
      },
    });

    console.log("✅ Created task:", task.title);

    // Create a daily log
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const log = await prisma.dailyLog.create({
      data: {
        userId: user1.id,
        date: today,
        mood: "GOOD",
        text: "Great first day!",
      },
    });

    console.log("✅ Created daily log");

    // Create attendance
    const attendance = await prisma.attendance.create({
      data: {
        userId: user1.id,
        date: today,
        status: "PRESENT",
        method: "GPS_SIM",
        locationLabel: "Office A",
      },
    });

    console.log("✅ Created attendance record");

    // Create a CLO
    const clo = await prisma.cLO.create({
      data: {
        title: "Communication Skills",
        description: "Ability to communicate effectively",
      },
    });

    console.log("✅ Created CLO:", clo.title);

    console.log("\n✅ Database seeded successfully!");
    console.log("\nTest users:");
    console.log("- Internee: ahmed@example.com (password: password123)");
    console.log("- Coach: coach@example.com (password: password123)");
    console.log("- University: university@example.com (password: password123)");
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
