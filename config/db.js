const mysql = require('mysql2/promise');

// Load dotenv unconditionally for now just to be safe, but it won't override existing env vars from Railway
require('dotenv').config();

const isProduction = process.env.NODE_ENV === 'production';

// Railway might resolve missing reference variables to empty strings instead of undefined.
// We use || to fall back if the string is empty.
const dbHost = process.env.DB_HOST || process.env.MYSQLHOST || 'localhost';
const dbPort = process.env.DB_PORT || process.env.MYSQLPORT || 3306;
const dbUser = process.env.DB_USER || process.env.MYSQLUSER || 'root';
const dbPassword = process.env.DB_PASSWORD || process.env.MYSQLPASSWORD || 'your_password';
const dbName = process.env.DB_NAME || process.env.MYSQLDATABASE || 'eventify_db';

const dbConfig = {
  host: dbHost,
  port: parseInt(dbPort),
  user: dbUser,
  password: dbPassword,
  database: dbName,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // Enable SSL for Railway production MySQL
  ...(isProduction && {
    ssl: { rejectUnauthorized: false }
  })
};

const pool = mysql.createPool(dbConfig);

// Test the connection on startup
pool.getConnection()
  .then(connection => {
    console.log('✅ Database connected successfully!');
    console.log(`   Host: ${dbHost}`);
    console.log(`   Port: ${dbPort}`);
    console.log(`   DB:   ${dbName}`);
    connection.release();
  })
  .catch(err => {
    console.error('❌ Database connection failed:', err.message);
    console.error('   Full error:', err);
    console.error('   Environment variables check:');
    console.error('   DB_HOST:', process.env.DB_HOST ? 'Set' : 'Empty/Undefined');
    console.error('   MYSQLHOST:', process.env.MYSQLHOST ? 'Set' : 'Empty/Undefined');
    console.error('   NODE_ENV:', process.env.NODE_ENV);
    console.error('   Config used:', {
      host: dbHost,
      port: dbPort,
      user: dbUser,
      database: dbName,
    });
  });

module.exports = {
  pool,
  query: async (sql, params) => {
    try {
      const [rows] = await pool.execute(sql, params);
      return rows;
    } catch (error) {
      console.error('Database query error:', error.message);
      console.error('SQL:', sql);
      throw error;
    }
  }
};
