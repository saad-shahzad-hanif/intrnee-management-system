const { PrismaClient } = require("../../generated/prisma");

const prisma = new PrismaClient({
  log: ["error"],
});

// Handle disconnection on process exit
process.on("SIGINT", async () => {
  await prisma.$disconnect();
  process.exit(0);
});

module.exports = prisma;
