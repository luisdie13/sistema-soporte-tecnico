import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { getAllProducts, getProductsByCustomer, createProduct } from '../controllers/productController.js';

const router = Router();

router.use(authenticate);

router.get('/', getAllProducts);
router.get('/by-customer/:nit', getProductsByCustomer);
router.post('/', createProduct);

export default router;
