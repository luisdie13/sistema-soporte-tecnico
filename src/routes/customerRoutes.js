import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { getAllCustomers, getCustomerByNit, createCustomer } from '../controllers/customerController.js';

const router = Router();

// All customer routes require authentication
router.use(authenticate);

/**
 * GET /api/customers
 * Retrieves all customers (companies)
 */
router.get('/', getAllCustomers);

/**
 * GET /api/customers/:nit
 * Retrieves a specific customer by their NIT (tax identification number)
 */
router.get('/:nit', getCustomerByNit);

/**
 * POST /api/customers
 * Creates a new customer with NIT, company name, and contact email
 */
router.post('/', createCustomer);

export default router;
