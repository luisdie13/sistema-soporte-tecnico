import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import pkg from 'pg';

const __dirname = dirname(fileURLToPath(import.meta.url));
// Load environment variables from .env file with override enabled
config({ path: resolve(__dirname, '../../.env'), override: true });

const { Pool } = pkg;

/**
 * PostgreSQL connection pool configuration
 * Creates a reusable pool of database connections for efficient connection management
 * Credentials are loaded from environment variables for security
 */
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT),
});

// Export the pool instance for use throughout the application
export default pool;
