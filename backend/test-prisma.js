const prisma = require('./src/prisma/client');

async function test() {
  try {
    const count = await prisma.user.count();
    console.log('User count:', count);
  } catch (error) {
    console.log('Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

test();