import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDatabase } from './database/database.js';
import authRoutes from './routes/auth.routes.js';
import clientRoutes from './routes/client.routes.js';
import contractRoutes from './routes/contract.routes.js';
import serviceRoutes from './routes/service.routes.js';
import materialRoutes from './routes/material.routes.js';
import reportRoutes from './routes/report.routes.js';
import { authenticateToken } from './middleware/auth.middleware.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true
}));
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Inicializar banco de dados
initDatabase().catch(console.error);

// Rotas públicas
app.use('/api/auth', authRoutes);

// Rotas protegidas
app.use('/api/clients', authenticateToken, clientRoutes);
app.use('/api/contracts', authenticateToken, contractRoutes);
app.use('/api/services', authenticateToken, serviceRoutes);
app.use('/api/materials', authenticateToken, materialRoutes);
app.use('/api/reports', authenticateToken, reportRoutes);

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});

