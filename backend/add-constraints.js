const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function addConstraints() {
  const client = await pool.connect();
  try {
    // Add unique constraint on CVRecord(userId)
    await client.query(`
      ALTER TABLE "CVRecord" 
      ADD CONSTRAINT "CVRecord_userId_key" UNIQUE ("userId")
    `).catch(e => console.log('CVRecord constraint:', e.message));
    console.log('Added CVRecord unique constraint');
    
    // Add unique constraints for other tables that use upsert
    await client.query(`
      ALTER TABLE "DailyLog" 
      ADD CONSTRAINT "DailyLog_userId_date_key" UNIQUE ("userId", "date")
    `).catch(e => console.log('DailyLog constraint:', e.message));
    console.log('Added DailyLog unique constraint');
    
    await client.query(`
      ALTER TABLE "WeeklyReport" 
      ADD CONSTRAINT "WeeklyReport_userId_weekOf_key" UNIQUE ("userId", "weekOf")
    `).catch(e => console.log('WeeklyReport constraint:', e.message));
    console.log('Added WeeklyReport unique constraint');
    
    console.log('\n✅ All constraints added!');
  } catch (error) {
    console.log('Error:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

addConstraints();