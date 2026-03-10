import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { getAllCustomers, getCustomerByNit, createCustomer } from '../controllers/customerController.js';

const router = Router();

router.use(authenticate);

router.get('/', getAllCustomers);
router.get('/:nit', getCustomerByNit);
router.post('/', createCustomer);

export default router;
