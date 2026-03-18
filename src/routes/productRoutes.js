import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { getAllProducts, getProductsByCustomer, createProduct } from '../controllers/productController.js';

const router = Router();

// All product routes require authentication
router.use(authenticate);

/**
 * GET /api/products
 * Retrieves all products across all customers
 */
router.get('/', getAllProducts);

/**
 * GET /api/products/by-customer/:nit
 * Retrieves all products for a specific customer identified by NIT
 */
router.get('/by-customer/:nit', getProductsByCustomer);

/**
 * POST /api/products
 * Creates a new product for a customer
 */
router.post('/', createProduct);

export default router;
