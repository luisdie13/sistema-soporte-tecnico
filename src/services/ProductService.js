import productRepository from '../repositories/productRepository.js';
import customerRepository from '../repositories/customerRepository.js';

class ProductService {
  /**
   * Service method: getAll
   * Retrieves all products
   * @returns {Array} - Array of product objects
   */
  async getAll() {
    return productRepository.findAll();
  }

  /**
   * Service method: getByCustomer
   * Retrieves all products for a specific customer by NIT
   * @param {string} nit - Customer NIT
   * @returns {Array} - Array of product objects for the customer
   */
  async getByCustomer(nit) {
    // Verify customer exists before retrieving products
    const customer = await customerRepository.findByNit(nit);
    if (!customer) throw new Error('Customer not found');
    return productRepository.findByCustomer(nit);
  }

  /**
   * Service method: getById
   * Retrieves a single product by ID
   * @param {string} productId - Product ID
   * @returns {Object} - Product object
   */
  async getById(productId) {
    const product = await productRepository.findById(productId);
    if (!product) throw new Error('Product not found');
    return product;
  }

  /**
   * Service method: create
   * Creates a new product for a customer after validating customer exists
   * @param {Object} data - Product data including nitCustomer, productName, description
   * @returns {Object} - Created product object
   */
  async create({ nitCustomer, productName, description }) {
    // Verify customer exists before creating product
    const customer = await customerRepository.findByNit(nitCustomer);
    if (!customer) throw new Error('Customer not found');
    return productRepository.create({ nitCustomer, productName, description });
  }
}

export default new ProductService();
