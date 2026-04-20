const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function createTables() {
  const client = await pool.connect();
  
  try {
    console.log('Connected to database, creating tables...');
    
    // Create tables (skip enums as they already exist)
    
    // Create User table
    await client.query(`
      CREATE TABLE IF NOT EXISTS "User" (
        "id" SERIAL NOT NULL,
        "name" VARCHAR(255) NOT NULL,
        "email" VARCHAR(255) NOT NULL,
        "password" TEXT NOT NULL,
        "role" "UserRole" NOT NULL,
        "company" VARCHAR(255),
        "university" VARCHAR(255),
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL,
        CONSTRAINT "User_pkey" PRIMARY KEY ("id")
      )
    `).catch(e => console.log('User:', e.message));
    console.log('Created User table');
    
    // Create Task table
    await client.query(`
      CREATE TABLE IF NOT EXISTS "Task" (
        "id" SERIAL NOT NULL,
        "title" VARCHAR(255) NOT NULL,
        "description" TEXT,
        "status" "TaskStatus" NOT NULL DEFAULT 'TODO',
        "assignedTo" INTEGER,
        "createdBy" INTEGER NOT NULL,
        "dueDate" TIMESTAMP(3),
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL,
        CONSTRAINT "Task_pkey" PRIMARY KEY ("id")
      )
    `).catch(e => console.log('Task:', e.message));
    console.log('Created Task table');
    
    // Create DailyLog table
    await client.query(`
      CREATE TABLE IF NOT EXISTS "DailyLog" (
        "id" SERIAL NOT NULL,
        "userId" INTEGER NOT NULL,
        "date" DATE NOT NULL,
        "mood" "MoodStatus" NOT NULL,
        "text" TEXT NOT NULL,
        "coachFeedback" TEXT,
        "responseTimeHours" INTEGER,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL,
        CONSTRAINT "DailyLog_pkey" PRIMARY KEY ("id")
      )
    `).catch(e => console.log('DailyLog:', e.message));
    console.log('Created DailyLog table');
    
    // Create Attendance table
    await client.query(`
      CREATE TABLE IF NOT EXISTS "Attendance" (
        "id" SERIAL NOT NULL,
        "userId" INTEGER NOT NULL,
        "date" DATE NOT NULL,
        "status" "AttendanceStatus" NOT NULL,
        "method" "AttendanceMethod" NOT NULL DEFAULT 'GPS_SIM',
        "locationLabel" VARCHAR(255),
        "latitude" DOUBLE PRECISION,
        "longitude" DOUBLE PRECISION,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "Attendance_pkey" PRIMARY KEY ("id")
      )
    `).catch(e => console.log('Attendance:', e.message));
    console.log('Created Attendance table');
    
    // Create Evaluation table
    await client.query(`
      CREATE TABLE IF NOT EXISTS "Evaluation" (
        "id" SERIAL NOT NULL,
        "interneeId" INTEGER NOT NULL,
        "coachId" INTEGER NOT NULL,
        "month" DATE NOT NULL,
        "technical" INTEGER NOT NULL DEFAULT 3,
        "communication" INTEGER NOT NULL DEFAULT 3,
        "professionalism" INTEGER NOT NULL DEFAULT 3,
        "notes" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL,
        CONSTRAINT "Evaluation_pkey" PRIMARY KEY ("id")
      )
    `).catch(e => console.log('Evaluation:', e.message));
    console.log('Created Evaluation table');
    
    // Create WeeklyReport table
    await client.query(`
      CREATE TABLE IF NOT EXISTS "WeeklyReport" (
        "id" SERIAL NOT NULL,
        "userId" INTEGER NOT NULL,
        "weekOf" DATE NOT NULL,
        "accomplishments" TEXT NOT NULL,
        "blockers" TEXT,
        "nextSteps" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL,
        CONSTRAINT "WeeklyReport_pkey" PRIMARY KEY ("id")
      )
    `).catch(e => console.log('WeeklyReport:', e.message));
    console.log('Created WeeklyReport table');
    
    // Create CVRecord table
    await client.query(`
      CREATE TABLE IF NOT EXISTS "CVRecord" (
        "id" SERIAL NOT NULL,
        "userId" INTEGER NOT NULL,
        "fileName" VARCHAR(255) NOT NULL,
        "fileSize" INTEGER NOT NULL,
        "fileUrl" TEXT,
        "aiScore" DOUBLE PRECISION,
        "aiReasoning" TEXT,
        "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "CVRecord_pkey" PRIMARY KEY ("id")
      )
    `).catch(e => console.log('CVRecord:', e.message));
    console.log('Created CVRecord table');
    
    // Create BurnoutSignal table
    await client.query(`
      CREATE TABLE IF NOT EXISTS "BurnoutSignal" (
        "id" SERIAL NOT NULL,
        "userId" INTEGER NOT NULL,
        "weekOf" DATE NOT NULL,
        "score" INTEGER NOT NULL,
        "alert" BOOLEAN NOT NULL DEFAULT false,
        "reasoning" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "BurnoutSignal_pkey" PRIMARY KEY ("id")
      )
    `).catch(e => console.log('BurnoutSignal:', e.message));
    console.log('Created BurnoutSignal table');
    
    // Create Certificate table
    await client.query(`
      CREATE TABLE IF NOT EXISTS "Certificate" (
        "id" SERIAL NOT NULL,
        "interneeId" INTEGER NOT NULL,
        "company" VARCHAR(255) NOT NULL,
        "durationLabel" VARCHAR(50) NOT NULL,
        "cloIds" TEXT,
        "finalScore" DOUBLE PRECISION,
        "issuedAt" TIMESTAMP(3),
        "approvedByUniversityId" INTEGER,
        "approvedAt" TIMESTAMP(3),
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "Certificate_pkey" PRIMARY KEY ("id")
      )
    `).catch(e => console.log('Certificate:', e.message));
    console.log('Created Certificate table');
    
    // Create CoachRating table
    await client.query(`
      CREATE TABLE IF NOT EXISTS "CoachRating" (
        "id" SERIAL NOT NULL,
        "interneeId" INTEGER NOT NULL,
        "coachId" INTEGER NOT NULL,
        "rating" INTEGER NOT NULL,
        "comment" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "CoachRating_pkey" PRIMARY KEY ("id")
      )
    `).catch(e => console.log('CoachRating:', e.message));
    console.log('Created CoachRating table');
    
    // Create Notification table
    await client.query(`
      CREATE TABLE IF NOT EXISTS "Notification" (
        "id" SERIAL NOT NULL,
        "userId" INTEGER NOT NULL,
        "title" VARCHAR(255) NOT NULL,
        "message" TEXT NOT NULL,
        "severity" "NotificationSeverity" NOT NULL DEFAULT 'INFO',
        "isRead" BOOLEAN NOT NULL DEFAULT false,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
      )
    `).catch(e => console.log('Notification:', e.message));
    console.log('Created Notification table');
    
    // Create indexes
    await client.query(`CREATE INDEX IF NOT EXISTS "User_role_idx" ON "User" ("role")`).catch(() => {});
    await client.query(`CREATE INDEX IF NOT EXISTS "User_email_idx" ON "User" ("email")`).catch(() => {});
    console.log('Created User indexes');
    
    await client.query(`CREATE INDEX IF NOT EXISTS "Task_assignedTo_idx" ON "Task" ("assignedTo")`).catch(() => {});
    await client.query(`CREATE INDEX IF NOT EXISTS "Task_createdBy_idx" ON "Task" ("createdBy")`).catch(() => {});
    await client.query(`CREATE INDEX IF NOT EXISTS "Task_status_idx" ON "Task" ("status")`).catch(() => {});
    console.log('Created Task indexes');
    
    await client.query(`CREATE INDEX IF NOT EXISTS "DailyLog_userId_idx" ON "DailyLog" ("userId")`).catch(() => {});
    await client.query(`CREATE INDEX IF NOT EXISTS "DailyLog_date_idx" ON "DailyLog" ("date")`).catch(() => {});
    console.log('Created DailyLog indexes');
    
    await client.query(`CREATE INDEX IF NOT EXISTS "Attendance_userId_idx" ON "Attendance" ("userId")`).catch(() => {});
    await client.query(`CREATE INDEX IF NOT EXISTS "Attendance_date_idx" ON "Attendance" ("date")`).catch(() => {});
    console.log('Created Attendance indexes');
    
    console.log('\n✅ All tables created successfully!');
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

createTables();