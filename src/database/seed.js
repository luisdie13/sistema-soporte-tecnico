import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import bcrypt from 'bcrypt';
import pkg from 'pg';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
config({ path: resolve(__dirname, '../../.env') });

const { Pool } = pkg;

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT),
});

async function hashPassword(plainPassword) {
  const saltRounds = parseInt(process.env.SALT_ROUNDS) || 12;
  return bcrypt.hash(plainPassword, saltRounds);
}

/**
 * Main seed function
 * Creates database tables and populates them with initial test data
 * Tables created: customers, users, products, tickets, comments
 * Includes sample customers, products, and test user accounts
 */
async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    await client.query(`
      CREATE TABLE IF NOT EXISTS customers (
        nit VARCHAR(20) PRIMARY KEY,
        company_name VARCHAR(150) NOT NULL,
        contact_email VARCHAR(100) UNIQUE NOT NULL,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        deleted_at TIMESTAMPTZ DEFAULT NULL
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        full_name VARCHAR(150) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role VARCHAR(20) NOT NULL CHECK (role IN ('L1', 'L2')),
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        deleted_at TIMESTAMPTZ DEFAULT NULL
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS products (
        product_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        nit_customer VARCHAR(20) NOT NULL,
        product_name VARCHAR(100) NOT NULL,
        description TEXT,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        deleted_at TIMESTAMPTZ DEFAULT NULL,
        CONSTRAINT fk_customer_product
          FOREIGN KEY (nit_customer) REFERENCES customers(nit) ON DELETE CASCADE
      )
    `);

    await client.query(`DO $$ BEGIN
      CREATE TYPE ticket_type AS ENUM ('INCIDENT', 'SERVICE_REQUEST', 'BUG', 'OTHER');
    EXCEPTION WHEN duplicate_object THEN NULL; END $$`);

    await client.query(`DO $$ BEGIN
      CREATE TYPE ticket_impact AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
    EXCEPTION WHEN duplicate_object THEN NULL; END $$`);

    await client.query(`
      CREATE TABLE IF NOT EXISTS tickets (
        ticket_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        product_id UUID NOT NULL,
        assigned_user_id UUID,
        subject VARCHAR(150) NOT NULL,
        description TEXT NOT NULL,
        type ticket_type NOT NULL,
        impact ticket_impact NOT NULL,
        status VARCHAR(20) DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'IN_PROGRESS', 'ESCALATED', 'CLOSED')),
        current_level INTEGER DEFAULT 1,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        deleted_at TIMESTAMPTZ DEFAULT NULL,
        CONSTRAINT fk_ticket_product FOREIGN KEY (product_id) REFERENCES products(product_id),
        CONSTRAINT fk_ticket_user FOREIGN KEY (assigned_user_id) REFERENCES users(user_id)
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS comments (
        comment_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        ticket_id UUID NOT NULL,
        user_id UUID NOT NULL,
        content TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        deleted_at TIMESTAMPTZ DEFAULT NULL,
        CONSTRAINT fk_comment_ticket FOREIGN KEY (ticket_id) REFERENCES tickets(ticket_id) ON DELETE CASCADE,
        CONSTRAINT fk_comment_user FOREIGN KEY (user_id) REFERENCES users(user_id)
      )
    `);

    console.log('Tables created.');

    // Seed customers
    await client.query(`
      INSERT INTO customers (nit, company_name, contact_email) VALUES
        ('1234567-8', 'Distribuidora Nacional S.A.', 'contacto@distnacional.com'),
        ('9876543-2', 'Industrias del Norte Ltda.', 'soporte@industriasnorte.com'),
        ('5555555-5', 'Supermercados El Sol', 'admin@elsol.com')
      ON CONFLICT (nit) DO NOTHING
    `);
    console.log('Customers seeded.');

    // Seed products
    await client.query(`
      INSERT INTO products (nit_customer, product_name, description) VALUES
        ('1234567-8', 'Medidor Trifásico MT-300', 'Medidor de energía trifásico industrial'),
        ('1234567-8', 'Panel Solar 500W', 'Sistema de generación solar residencial'),
        ('9876543-2', 'Transformador 50KVA', 'Transformador de distribución eléctrica'),
        ('9876543-2', 'UPS Industrial 10KVA', 'Sistema de respaldo de energía ininterrumpida'),
        ('5555555-5', 'Iluminación LED Comercial', 'Sistema de iluminación LED para locales comerciales'),
        ('5555555-5', 'Tablero Eléctrico Principal', 'Tablero de distribución eléctrica principal')
      ON CONFLICT DO NOTHING
    `);
    console.log('Products seeded.');

    // Seed users with bcrypt hashed passwords
    const l1hash1 = await hashPassword('l1pass123');
    const l1hash2 = await hashPassword('l1pass456');
    const l2hash1 = await hashPassword('l2pass123');
    const l2hash2 = await hashPassword('l2pass456');

    await client.query(`
      INSERT INTO users (full_name, email, password_hash, role) VALUES
        ('Carlos Méndez', 'carlos.mendez@electrotech.com', $1, 'L1'),
        ('Ana García', 'ana.garcia@electrotech.com', $2, 'L1'),
        ('Roberto Fuentes', 'roberto.fuentes@electrotech.com', $3, 'L2'),
        ('María Rodríguez', 'maria.rodriguez@electrotech.com', $4, 'L2')
      ON CONFLICT (email) DO NOTHING
    `, [l1hash1, l1hash2, l2hash1, l2hash2]);
    console.log('Users seeded.');

    await client.query('COMMIT');
    console.log('\nSeed completed successfully.');
    console.log('\nTest credentials:');
    console.log('  L1 - carlos.mendez@electrotech.com  / l1pass123');
    console.log('  L1 - ana.garcia@electrotech.com     / l1pass456');
    console.log('  L2 - roberto.fuentes@electrotech.com / l2pass123');
    console.log('  L2 - maria.rodriguez@electrotech.com / l2pass456');

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Seed failed:', err.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
  