const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function checkConstraints() {
  const client = await pool.connect();
  try {
    // Check unique constraints on Attendance table
    const result = await client.query(`
      SELECT constraint_name 
      FROM information_schema.table_constraints 
      WHERE table_name = 'Attendance' AND constraint_type = 'UNIQUE'
    `);
    console.log('Unique constraints on Attendance:', result.rows);
    
    // Add unique constraint if missing
    if (result.rows.length === 0) {
      await client.query(`
        ALTER TABLE "Attendance" 
        ADD CONSTRAINT "Attendance_userId_date_key" UNIQUE ("userId", "date")
      `);
      console.log('Added unique constraint on Attendance(userId, date)');
    }
  } catch (error) {
    console.log('Error:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

checkConstraints();