import customerService from '../services/CustomerService.js';

/**
 * Controller: getAllCustomers
 * Retrieves all customers (companies)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export async function getAllCustomers(req, res) {
  try {
    const customers = await customerService.getAll();
    res.json(customers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

/**
 * Controller: getCustomerByNit
 * Retrieves a single customer by their NIT (tax identification number)
 * @param {Object} req - Express request object with NIT in params
 * @param {Object} res - Express response object
 */
export async function getCustomerByNit(req, res) {
  try {
    const customer = await customerService.getByNit(req.params.nit);
    res.json(customer);
  } catch (err) {
    res.status(404).json({ message: err.message });
  }
}

/**
 * Controller: createCustomer
 * Creates a new customer (company) with NIT, company name, and contact email
 * @param {Object} req - Express request object with customer details in body
 * @param {Object} res - Express response object
 */
export async function createCustomer(req, res) {
  try {
    const { nit, companyName, contactEmail } = req.body;
    // Validate that all required fields are provided
    if (!nit || !companyName || !contactEmail) {
      return res.status(400).json({ message: 'nit, companyName, and contactEmail are required' });
    }
    // Create the customer record
    const customer = await customerService.create({ nit, companyName, contactEmail });
    res.status(201).json(customer);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}
