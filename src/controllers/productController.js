import productService from '../services/ProductService.js';

export async function getAllProducts(req, res) {
  try {
    const products = await productService.getAll();
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function getProductsByCustomer(req, res) {
  try {
    const products = await productService.getByCustomer(req.params.nit);
    res.json(products);
  } catch (err) {
    res.status(404).json({ message: err.message });
  }
}

export async function createProduct(req, res) {
  try {
    const { nitCustomer, productName, description } = req.body;
    if (!nitCustomer || !productName) {
      return res.status(400).json({ message: 'nitCustomer and productName are required' });
    }
    const product = await productService.create({ nitCustomer, productName, description });
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}
