<<<<<<< HEAD
const { PrismaClient } = require("@prisma/client");
=======
const { PrismaClient } = require("../../generated/prisma");
>>>>>>> f5ea805f9f1b8d0e7c1351e3c8182e5005841a98

const prisma = new PrismaClient({
  log: ["error"],
});

// Handle disconnection on process exit
process.on("SIGINT", async () => {
  await prisma.$disconnect();
  process.exit(0);
});

module.exports = prisma;
