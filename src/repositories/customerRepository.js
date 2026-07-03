import pool from '../config/db.js';

class CustomerRepository {
  /**
   * Repository method: findAll
   * Retrieves all non-deleted customers sorted by company name
   * @returns {Array} - Array of customer objects
   */
  async findAll() {
    const { rows } = await pool.query(
      'SELECT * FROM customers WHERE deleted_at IS NULL ORDER BY company_name'
    );
    return rows;
  }

  /**
   * Repository method: findByNit
   * Retrieves a customer by their NIT (tax identification number)
   * @param {string} nit - Customer NIT
   * @returns {Object|null} - Customer object or null if not found
   */
  async findByNit(nit) {
    const { rows } = await pool.query(
      'SELECT * FROM customers WHERE nit = $1 AND deleted_at IS NULL',
      [nit]
    );
    return rows[0] || null;
  }

  /**
   * Repository method: create
   * Creates a new customer
   * @param {Object} data - Customer data including nit, companyName, contactEmail
   * @returns {Object} - Created customer object
   */
  async create({ nit, companyName, contactEmail }) {
    const { rows } = await pool.query(
      `INSERT INTO customers (nit, company_name, contact_email)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [nit, companyName, contactEmail]
    );
    return rows[0];
  }

}

export default new CustomerRepository();
