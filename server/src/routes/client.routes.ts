import express from 'express';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { authorizeRoles } from '../middleware/auth.middleware.js';
import db from '../database/database.js';

const router = express.Router();

// Listar todos os clientes (apenas manager)
router.get('/', authorizeRoles('manager'), (req, res) => {
  try {
    const clients = db.prepare(`
      SELECT id, name, email, phone, address, created_at
      FROM users
      WHERE role = 'client'
      ORDER BY name
    `).all();

    res.json(clients);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar clientes' });
  }
});

// Listar providers (apenas manager) - DEVE VIR ANTES DE /:id
router.get('/providers/list', authorizeRoles('manager'), (req, res) => {
  try {
    const providers = db.prepare(`
      SELECT id, name, email, phone, address, created_at
      FROM users
      WHERE role = 'provider'
      ORDER BY name
    `).all();

    res.json(providers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar prestadores' });
  }
});

// Obter cliente específico
router.get('/:id', (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    
    // Cliente só pode ver seus próprios dados, manager pode ver todos
    if (req.user?.role === 'client' && req.user.id !== id) {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    const client = db.prepare(`
      SELECT id, name, email, phone, address, created_at
      FROM users
      WHERE id = ? AND role = 'client'
    `).get(id);

    if (!client) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }

    res.json(client);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar cliente' });
  }
});

export default router;

