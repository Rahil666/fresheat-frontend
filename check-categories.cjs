const pool = require('./backend-mysql/config/database');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: './backend-mysql/.env' });

async function check() {
  try {
    const [rows] = await pool.query('SELECT id, name FROM categories');
    console.log('--- Categories ---');
    console.log(JSON.stringify(rows, null, 2));
    process.exit(0);
  } catch (err) {
    console.error('Error checking categories:', err);
    process.exit(1);
  }
}
check();
