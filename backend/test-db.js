const prisma = require('./src/prisma/client');

async function testConnection() {
  try {
    console.log('Testing database connection...');
    await prisma.$connect();
    console.log('Database connected successfully!');
    
    // Try a simple query
    const userCount = await prisma.user.count();
    console.log('User count:', userCount);
    
    await prisma.$disconnect();
  } catch (error) {
    console.error('Database error:', error.message);
    console.error('Error code:', error.code);
    console.error('Error meta:', error.meta);
  }
}

testConnection();