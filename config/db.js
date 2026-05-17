const mysql = require('mysql2/promise');

// Only load dotenv in local development — Railway injects env vars natively
if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config();
}

const isProduction = process.env.NODE_ENV === 'production';

const dbConfig = {
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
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
    console.log(`   Host: ${process.env.DB_HOST}`);
    console.log(`   Port: ${process.env.DB_PORT || 3306}`);
    console.log(`   DB:   ${process.env.DB_NAME}`);
    connection.release();
  })
  .catch(err => {
    console.error('❌ Database connection failed:', err.message);
    console.error('   Full error:', err);
    console.error('   Config used:', {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      database: process.env.DB_NAME,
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
