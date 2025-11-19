import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { authorizeRoles } from '../middleware/auth.middleware.js';
import db from '../database/database.js';

const router = express.Router();

// Criar contrato (apenas manager)
router.post('/', authorizeRoles('manager'), (req, res) => {
  try {
    const { client_id, description, maintenance_period_days, start_date, end_date } = req.body;

    if (!client_id || !description || !maintenance_period_days || !start_date) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando' });
    }

    if (description.trim().length < 5) {
      return res.status(400).json({ error: 'Descrição deve ter pelo menos 5 caracteres' });
    }

    if (parseInt(maintenance_period_days) < 1) {
      return res.status(400).json({ error: 'Período de manutenção deve ser pelo menos 1 dia' });
    }

    const startDate = new Date(start_date);
    if (isNaN(startDate.getTime())) {
      return res.status(400).json({ error: 'Data de início inválida' });
    }

    if (end_date) {
      const endDate = new Date(end_date);
      if (isNaN(endDate.getTime())) {
        return res.status(400).json({ error: 'Data de término inválida' });
      }
      if (endDate <= startDate) {
        return res.status(400).json({ error: 'Data de término deve ser posterior à data de início' });
      }
    }

    // Verificar se o cliente existe
    const client = db.prepare('SELECT id FROM users WHERE id = ? AND role = ?').get(client_id, 'client');
    if (!client) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }

    const id = uuidv4();
    db.prepare(`
      INSERT INTO contracts (id, client_id, description, maintenance_period_days, start_date, end_date, status)
      VALUES (?, ?, ?, ?, ?, ?, 'active')
    `).run(id, client_id, description, maintenance_period_days, start_date, end_date || null);

    const contract = db.prepare('SELECT * FROM contracts WHERE id = ?').get(id);
    res.status(201).json(contract);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao criar contrato' });
  }
});

// Listar contratos
router.get('/', (req: AuthRequest, res) => {
  try {
    let contracts;

    if (req.user?.role === 'client') {
      contracts = db.prepare(`
        SELECT c.*, u.name as client_name, u.email as client_email
        FROM contracts c
        JOIN users u ON c.client_id = u.id
        WHERE c.client_id = ?
        ORDER BY c.start_date DESC
      `).all(req.user.id);
    } else {
      contracts = db.prepare(`
        SELECT c.*, u.name as client_name, u.email as client_email
        FROM contracts c
        JOIN users u ON c.client_id = u.id
        ORDER BY c.start_date DESC
      `).all();
    }

    res.json(contracts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar contratos' });
  }
});

// Obter contrato específico
router.get('/:id', (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    
    const contract = db.prepare(`
      SELECT c.*, u.name as client_name, u.email as client_email
      FROM contracts c
      JOIN users u ON c.client_id = u.id
      WHERE c.id = ?
    `).get(id);

    if (!contract) {
      return res.status(404).json({ error: 'Contrato não encontrado' });
    }

    // Cliente só pode ver seus próprios contratos
    if (req.user?.role === 'client' && contract.client_id !== req.user.id) {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    res.json(contract);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar contrato' });
  }
});

// Atualizar contrato (apenas manager)
router.put('/:id', authorizeRoles('manager'), (req, res) => {
  try {
    const { id } = req.params;
    const { description, maintenance_period_days, start_date, end_date, status } = req.body;

    const contract = db.prepare('SELECT * FROM contracts WHERE id = ?').get(id);
    if (!contract) {
      return res.status(404).json({ error: 'Contrato não encontrado' });
    }

    db.prepare(`
      UPDATE contracts
      SET description = COALESCE(?, description),
          maintenance_period_days = COALESCE(?, maintenance_period_days),
          start_date = COALESCE(?, start_date),
          end_date = ?,
          status = COALESCE(?, status)
      WHERE id = ?
    `).run(description, maintenance_period_days, start_date, end_date, status, id);

    const updated = db.prepare('SELECT * FROM contracts WHERE id = ?').get(id);
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao atualizar contrato' });
  }
});

export default router;





