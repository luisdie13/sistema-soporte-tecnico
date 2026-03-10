import productRepository from '../repositories/productRepository.js';
import customerRepository from '../repositories/customerRepository.js';

class ProductService {
  async getAll() {
    return productRepository.findAll();
  }

  async getByCustomer(nit) {
    const customer = await customerRepository.findByNit(nit);
    if (!customer) throw new Error('Customer not found');
    return productRepository.findByCustomer(nit);
  }

  async getById(productId) {
    const product = await productRepository.findById(productId);
    if (!product) throw new Error('Product not found');
    return product;
  }

  async create({ nitCustomer, productName, description }) {
    const customer = await customerRepository.findByNit(nitCustomer);
    if (!customer) throw new Error('Customer not found');
    return productRepository.create({ nitCustomer, productName, description });
  }
}

export default new ProductService();
