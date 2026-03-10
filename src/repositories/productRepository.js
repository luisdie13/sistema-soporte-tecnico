import pool from '../config/db.js';

class ProductRepository {
  async findByCustomer(nit) {
    const { rows } = await pool.query(
      'SELECT * FROM products WHERE nit_customer = $1 AND deleted_at IS NULL ORDER BY product_name',
      [nit]
    );
    return rows;
  }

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

  async create({ nitCustomer, productName, description }) {
    const { rows } = await pool.query(
      `INSERT INTO products (nit_customer, product_name, description)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [nitCustomer, productName, description]
    );
    return rows[0];
  }

  async softDelete(productId) {
    await pool.query(
      'UPDATE products SET deleted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE product_id = $1',
      [productId]
    );
  }
}

export default new ProductRepository();
