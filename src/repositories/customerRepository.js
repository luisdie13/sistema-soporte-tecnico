import pool from '../config/db.js';

class CustomerRepository {
  async findAll() {
    const { rows } = await pool.query(
      'SELECT * FROM customers WHERE deleted_at IS NULL ORDER BY company_name'
    );
    return rows;
  }

  async findByNit(nit) {
    const { rows } = await pool.query(
      'SELECT * FROM customers WHERE nit = $1 AND deleted_at IS NULL',
      [nit]
    );
    return rows[0] || null;
  }

  async create({ nit, companyName, contactEmail }) {
    const { rows } = await pool.query(
      `INSERT INTO customers (nit, company_name, contact_email)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [nit, companyName, contactEmail]
    );
    return rows[0];
  }

  async softDelete(nit) {
    await pool.query(
      'UPDATE customers SET deleted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE nit = $1',
      [nit]
    );
  }
}

export default new CustomerRepository();
