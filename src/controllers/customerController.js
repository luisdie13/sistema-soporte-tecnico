import customerService from '../services/CustomerService.js';

export async function getAllCustomers(req, res) {
  try {
    const customers = await customerService.getAll();
    res.json(customers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function getCustomerByNit(req, res) {
  try {
    const customer = await customerService.getByNit(req.params.nit);
    res.json(customer);
  } catch (err) {
    res.status(404).json({ message: err.message });
  }
}

export async function createCustomer(req, res) {
  try {
    const { nit, companyName, contactEmail } = req.body;
    if (!nit || !companyName || !contactEmail) {
      return res.status(400).json({ message: 'nit, companyName, and contactEmail are required' });
    }
    const customer = await customerService.create({ nit, companyName, contactEmail });
    res.status(201).json(customer);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}
