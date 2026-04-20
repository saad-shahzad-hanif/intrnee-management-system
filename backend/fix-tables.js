const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function fixTables() {
  const client = await pool.connect();
  try {
    // Drop lowercase tables that conflict with Prisma
    const tablesToDrop = [
      'user', 'task', 'dailylog', 'attendance', 'evaluation', 
      'weeklyreport', 'cvrecord', 'burnoutsignal', 'certificate', 
      'coachrating', 'notification', 'clo'
    ];
    
    for (const table of tablesToDrop) {
      try {
        await client.query(`DROP TABLE IF EXISTS "${table}" CASCADE`);
        console.log(`Dropped table: ${table}`);
      } catch (e) {
        console.log(`Error dropping ${table}:`, e.message);
      }
    }
    
    console.log('\n✅ Fixed! Now using Prisma case-sensitive table names.');
  } catch (error) {
    console.log('Error:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

fixTables();