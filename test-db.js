const db = require('./config/db');

async function testConnection() {
  try {
    const result = await db.query('SELECT 1 + 1 AS solution');
    console.log('✅ Database connected successfully!');
    console.log('Test Query Result:', result[0].solution === 2 ? 'OK' : 'Failed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Database connection failed!');
    console.error(error.message);
    process.exit(1);
  }
}

testConnection();
