import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { AuthRequest } from '../middleware/auth.middleware.js';
import db from '../database/database.js';

const router = express.Router();

// Criar solicitação de material adicional
router.post('/', (req: AuthRequest, res) => {
  try {
    const { service_id, description, quantity, unit } = req.body;

    if (!service_id || !description) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando' });
    }

    // Verificar se o serviço existe e se o usuário tem acesso
    const service = db.prepare(`
      SELECT s.*, c.client_id
      FROM services s
      JOIN contracts c ON s.contract_id = c.id
      WHERE s.id = ?
    `).get(service_id) as any;

    if (!service) {
      return res.status(404).json({ error: 'Serviço não encontrado' });
    }

    // Cliente ou provider podem solicitar materiais
    if (req.user?.role === 'client' && service.client_id !== req.user.id) {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    const id = uuidv4();
    db.prepare(`
      INSERT INTO additional_materials (id, service_id, description, quantity, unit, status, requested_by)
      VALUES (?, ?, ?, ?, ?, 'requested', ?)
    `).run(id, service_id, description, quantity || null, unit || null, req.user!.id);

    const material = db.prepare('SELECT * FROM additional_materials WHERE id = ?').get(id);
    res.status(201).json(material);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao criar solicitação de material' });
  }
});

// Listar materiais (por serviço ou todos)
router.get('/', (req: AuthRequest, res) => {
  try {
    const { service_id } = req.query;

    let materials;

    if (service_id) {
      materials = db.prepare(`
        SELECT am.*, u.name as requested_by_name
        FROM additional_materials am
        JOIN users u ON am.requested_by = u.id
        WHERE am.service_id = ?
        ORDER BY am.created_at DESC
      `).all(service_id);
    } else {
      materials = db.prepare(`
        SELECT am.*, u.name as requested_by_name, s.id as service_id
        FROM additional_materials am
        JOIN users u ON am.requested_by = u.id
        JOIN services s ON am.service_id = s.id
        ORDER BY am.created_at DESC
      `).all();
    }

    res.json(materials);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar materiais' });
  }
});

// Atualizar status do material (apenas manager)
router.put('/:id', (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['requested', 'approved', 'rejected', 'delivered'].includes(status)) {
      return res.status(400).json({ error: 'Status inválido' });
    }

    // Apenas manager pode aprovar/rejeitar
    if (req.user?.role !== 'manager' && status !== 'requested') {
      return res.status(403).json({ error: 'Apenas gerente pode aprovar/rejeitar materiais' });
    }

    const material = db.prepare('SELECT * FROM additional_materials WHERE id = ?').get(id);
    if (!material) {
      return res.status(404).json({ error: 'Material não encontrado' });
    }

    db.prepare('UPDATE additional_materials SET status = ? WHERE id = ?').run(status, id);

    const updated = db.prepare('SELECT * FROM additional_materials WHERE id = ?').get(id);
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao atualizar material' });
  }
});

export default router;





