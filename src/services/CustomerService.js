import customerRepository from '../repositories/customerRepository.js';

class CustomerService {
  async getAll() {
    return customerRepository.findAll();
  }

  async getByNit(nit) {
    const customer = await customerRepository.findByNit(nit);
    if (!customer) throw new Error('Customer not found');
    return customer;
  }

  async create({ nit, companyName, contactEmail }) {
    const existing = await customerRepository.findByNit(nit);
    if (existing) throw new Error('A customer with that NIT already exists');
    return customerRepository.create({ nit, companyName, contactEmail });
  }
}

export default new CustomerService();
