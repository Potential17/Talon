// ============================================
// config/db.js — Database Configuration
// ============================================
// PURPOSE: Sets up the MySQL database connection pool.
//
// WHY A POOL?
//   A "pool" creates multiple reusable connections to the database.
//   This is faster than opening a new connection for every request.
//
// HOW IT WORKS:
//   - We read database credentials from the .env file.
//   - We create a connection pool using mysql2.
//   - We export the pool so other files (models) can use it to run queries.
//
// NOTE: We are NOT connecting to the database yet.
//       This file just prepares the configuration for later use.
// ============================================

const mysql = require('mysql2');

// Create a connection pool using environment variables
const pool = mysql.createPool({
  host: process.env.DB_HOST,       // Database server address (usually 'localhost')
  user: process.env.DB_USER,       // Your MySQL username (usually 'root')
  password: process.env.DB_PASSWORD, // Your MySQL password
  database: process.env.DB_NAME,   // The database name to connect to
  waitForConnections: true,        // Wait if all connections are busy
  connectionLimit: 10,             // Max 10 simultaneous connections
  queueLimit: 0                    // Unlimited waiting requests
});

// Export the promise-based version of the pool
// Using .promise() lets us use async/await syntax instead of callbacks
module.exports = pool.promise();
