import productService from '../services/ProductService.js';

/**
 * Controller: getAllProducts
 * Retrieves all products across all customers
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export async function getAllProducts(req, res) {
  try {
    const products = await productService.getAll();
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

/**
 * Controller: getProductsByCustomer
 * Retrieves all products for a specific customer identified by NIT
 * @param {Object} req - Express request object with customer NIT in params
 * @param {Object} res - Express response object
 */
export async function getProductsByCustomer(req, res) {
  try {
    const products = await productService.getByCustomer(req.params.nit);
    res.json(products);
  } catch (err) {
    res.status(404).json({ message: err.message });
  }
}

/**
 * Controller: createProduct
 * Creates a new product for a specific customer
 * @param {Object} req - Express request object with product details in body
 * @param {Object} res - Express response object
 */
export async function createProduct(req, res) {
  try {
    const { nitCustomer, productName, description } = req.body;
    // Validate that customer NIT and product name are provided
    if (!nitCustomer || !productName) {
      return res.status(400).json({ message: 'nitCustomer and productName are required' });
    }
    // Create the product record
    const product = await productService.create({ nitCustomer, productName, description });
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}
