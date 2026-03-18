import pool from '../config/db.js';

class ProductRepository {
  /**
   * Repository method: findByCustomer
   * Retrieves all products for a specific customer sorted by product name
   * @param {string} nit - Customer NIT
   * @returns {Array} - Array of product objects
   */
  async findByCustomer(nit) {
    const { rows } = await pool.query(
      'SELECT * FROM products WHERE nit_customer = $1 AND deleted_at IS NULL ORDER BY product_name',
      [nit]
    );
    return rows;
  }

  /**
   * Repository method: findById
   * Retrieves a single product with customer company name
   * @param {string} productId - Product ID (UUID)
   * @returns {Object|null} - Product object with customer info or null if not found
   */
  async findById(productId) {
    const { rows } = await pool.query(
      `SELECT p.*, c.company_name
       FROM products p
       JOIN customers c ON c.nit = p.nit_customer
       WHERE p.product_id = $1 AND p.deleted_at IS NULL`,
      [productId]
    );
    return rows[0] || null;
  }

  /**
   * Repository method: findAll
   * Retrieves all products with customer information, sorted by company then product name
   * @returns {Array} - Array of product objects with customer details
   */
  async findAll() {
    const { rows } = await pool.query(
      `SELECT p.*, c.company_name
       FROM products p
       JOIN customers c ON c.nit = p.nit_customer
       WHERE p.deleted_at IS NULL
       ORDER BY c.company_name, p.product_name`
    );
    return rows;
  }

  /**
   * Repository method: create
   * Creates a new product for a customer
   * @param {Object} data - Product data including nitCustomer, productName, description
   * @returns {Object} - Created product object
   */
  async create({ nitCustomer, productName, description }) {
    const { rows } = await pool.query(
      `INSERT INTO products (nit_customer, product_name, description)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [nitCustomer, productName, description]
    );
    return rows[0];
  }

  /**
   * Repository method: softDelete
   * Soft-deletes a product by setting deleted_at timestamp (does not remove from database)
   * @param {string} productId - Product ID (UUID)
   */
  async softDelete(productId) {
    await pool.query(
      'UPDATE products SET deleted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE product_id = $1',
      [productId]
    );
  }
}

export default new ProductRepository();
