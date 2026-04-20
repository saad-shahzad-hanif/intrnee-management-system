const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function checkTables() {
  const client = await pool.connect();
  try {
    const result = await client.query('SELECT table_name FROM information_schema.tables WHERE table_schema = $1', ['public']);
    console.log('Tables in database:', result.rows.map(t => t.table_name));
  } catch (error) {
    console.log('Error:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

checkTables();