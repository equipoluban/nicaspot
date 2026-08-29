const pool = require('./config/db');
async function run() {
  try {
    await pool.query("ALTER TABLE users MODIFY COLUMN status ENUM('active', 'suspended', 'pending_deletion') DEFAULT 'active'");
    void('Altered status');
  } catch(e) { void(e) }
  try {
    await pool.query("ALTER TABLE users ADD COLUMN deletion_scheduled_at TIMESTAMP NULL");
    void('Added deletion_scheduled_at');
  } catch(e) { void(e) }
  void('Migration done');
  process.exit(0);
}
run();
