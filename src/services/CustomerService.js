import customerRepository from '../repositories/customerRepository.js';

class CustomerService {
  /**
   * Service method: getAll
   * Retrieves all customers
   * @returns {Array} - Array of customer objects
   */
  async getAll() {
    return customerRepository.findAll();
  }

  /**
   * Service method: getByNit
   * Retrieves a customer by their NIT (tax identification number)
   * @param {string} nit - Customer NIT
   * @returns {Object} - Customer object
   */
  async getByNit(nit) {
    const customer = await customerRepository.findByNit(nit);
    if (!customer) throw new Error('Customer not found');
    return customer;
  }

  /**
   * Service method: create
   * Creates a new customer after checking NIT uniqueness
   * @param {Object} data - Customer data including nit, companyName, contactEmail
   * @returns {Object} - Created customer object
   */
  async create({ nit, companyName, contactEmail }) {
    // Check if customer with this NIT already exists
    const existing = await customerRepository.findByNit(nit);
    if (existing) throw new Error('A customer with that NIT already exists');
    return customerRepository.create({ nit, companyName, contactEmail });
  }
}

export default new CustomerService();
