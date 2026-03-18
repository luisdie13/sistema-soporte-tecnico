import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join, resolve } from 'path';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import ticketRoutes from './routes/ticketRoutes.js';
import customerRoutes from './routes/customerRoutes.js';
import productRoutes from './routes/productRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from .env file
config({ path: resolve(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS for all routes and parse incoming JSON requests
app.use(cors());
app.use(express.json());

// Serve static frontend files from the public directory
app.use(express.static(join(__dirname, '../public')));

// Mount API route handlers for different resources
app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/products', productRoutes);

/**
 * Catch-all route: serves index.html for any unmatched route
 * This enables client-side routing for SPA (Single Page Application)
 */
app.get('/{*path}', (req, res) => {
  res.sendFile(join(__dirname, '../public/index.html'));
});

// Start the server and listen on the specified port
app.listen(PORT, () => {
  console.log(`ElectroTech Support System running on http://localhost:${PORT}`);
});
