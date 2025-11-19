import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { authorizeRoles } from '../middleware/auth.middleware.js';
import db from '../database/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configurar multer para upload de imagens
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Apenas imagens são permitidas'));
    }
  }
});

const router = express.Router();

// Criar serviço (apenas manager)
router.post('/', authorizeRoles('manager'), (req, res) => {
  try {
    const { contract_id, provider_id, scheduled_date } = req.body;

    if (!contract_id || !provider_id || !scheduled_date) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando' });
    }

    // Validar data
    const scheduledDate = new Date(scheduled_date);
    if (isNaN(scheduledDate.getTime())) {
      return res.status(400).json({ error: 'Data agendada inválida' });
    }

    // Verificar se o contrato existe e está ativo
    const contract = db.prepare('SELECT * FROM contracts WHERE id = ?').get(contract_id) as any;
    if (!contract) {
      return res.status(404).json({ error: 'Contrato não encontrado' });
    }
    if (contract.status !== 'active') {
      return res.status(400).json({ error: 'Só é possível criar serviços para contratos ativos' });
    }

    // Verificar se o prestador existe
    const provider = db.prepare('SELECT id FROM users WHERE id = ? AND role = ?').get(provider_id, 'provider');
    if (!provider) {
      return res.status(404).json({ error: 'Prestador não encontrado' });
    }

    const id = uuidv4();
    db.prepare(`
      INSERT INTO services (id, contract_id, provider_id, scheduled_date, status)
      VALUES (?, ?, ?, ?, 'scheduled')
    `).run(id, contract_id, provider_id, scheduled_date);

    const service = db.prepare('SELECT * FROM services WHERE id = ?').get(id);
    res.status(201).json(service);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao criar serviço' });
  }
});

// Listar serviços
router.get('/', (req: AuthRequest, res) => {
  try {
    const { client_id, month, year, status } = req.query;
    let services;

    if (req.user?.role === 'client') {
      services = db.prepare(`
        SELECT s.*, 
               c.description as contract_description,
               u.name as provider_name,
               u2.name as client_name
        FROM services s
        JOIN contracts c ON s.contract_id = c.id
        JOIN users u ON s.provider_id = u.id
        JOIN users u2 ON c.client_id = u2.id
        WHERE c.client_id = ?
        ORDER BY s.scheduled_date DESC
      `).all(req.user.id);
      
      // Aplicar filtros no código (banco JSON não suporta strftime)
      if (month || year || status) {
        services = services.filter((s: any) => {
          if (status && s.status !== status) return false;
          if (month || year) {
            const serviceDate = new Date(s.scheduled_date);
            if (month && String(serviceDate.getMonth() + 1).padStart(2, '0') !== String(month).padStart(2, '0')) return false;
            if (year && String(serviceDate.getFullYear()) !== String(year)) return false;
          }
          return true;
        });
      }
    } else if (req.user?.role === 'provider') {
      services = db.prepare(`
        SELECT s.*, 
               c.description as contract_description,
               u.name as provider_name,
               u2.name as client_name,
               u2.address as client_address
        FROM services s
        JOIN contracts c ON s.contract_id = c.id
        JOIN users u ON s.provider_id = u.id
        JOIN users u2 ON c.client_id = u2.id
        WHERE s.provider_id = ?
        ORDER BY s.scheduled_date DESC
      `).all(req.user.id);
    } else {
      // Manager pode filtrar por cliente
      let query = `
        SELECT s.*, 
               c.description as contract_description,
               u.name as provider_name,
               u2.name as client_name,
               u2.id as client_id
        FROM services s
        JOIN contracts c ON s.contract_id = c.id
        JOIN users u ON s.provider_id = u.id
        JOIN users u2 ON c.client_id = u2.id
      `;
      
      const params: any[] = [];
      
      if (client_id) {
        query += ` WHERE c.client_id = ?`;
        params.push(client_id);
      }
      
      query += ` ORDER BY s.scheduled_date DESC`;
      
      services = db.prepare(query).all(...params);
      
      // Aplicar filtros no código (banco JSON não suporta strftime)
      if (month || year || status) {
        services = services.filter((s: any) => {
          if (status && s.status !== status) return false;
          if (month || year) {
            const serviceDate = new Date(s.scheduled_date);
            if (month && String(serviceDate.getMonth() + 1).padStart(2, '0') !== String(month).padStart(2, '0')) return false;
            if (year && String(serviceDate.getFullYear()) !== String(year)) return false;
          }
          return true;
        });
      }
    }

    res.json(services);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar serviços' });
  }
});

// Histórico de serviços por cliente (apenas manager)
router.get('/history/:client_id', authorizeRoles('manager'), (req, res) => {
  try {
    const { client_id } = req.params;
    const { month, year, status } = req.query;

    let services = db.prepare(`
      SELECT s.*, 
             c.description as contract_description,
             u.name as provider_name,
             u2.name as client_name
      FROM services s
      JOIN contracts c ON s.contract_id = c.id
      JOIN users u ON s.provider_id = u.id
      JOIN users u2 ON c.client_id = u2.id
      WHERE c.client_id = ?
      ORDER BY s.scheduled_date DESC
    `).all(client_id);
    
    // Aplicar filtros no código (banco JSON não suporta strftime)
    if (month || year || status) {
      services = services.filter((s: any) => {
        if (status && s.status !== status) return false;
        if (month || year) {
          const serviceDate = new Date(s.scheduled_date);
          if (month && String(serviceDate.getMonth() + 1).padStart(2, '0') !== String(month).padStart(2, '0')) return false;
          if (year && String(serviceDate.getFullYear()) !== String(year)) return false;
        }
        return true;
      });
    }
    
    res.json(services);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar histórico' });
  }
});

// Obter serviço específico
router.get('/:id', (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    
    const service = db.prepare(`
      SELECT s.*, 
             c.description as contract_description,
             c.client_id,
             u.name as provider_name,
             u2.name as client_name,
             u2.address as client_address
      FROM services s
      JOIN contracts c ON s.contract_id = c.id
      JOIN users u ON s.provider_id = u.id
      JOIN users u2 ON c.client_id = u2.id
      WHERE s.id = ?
    `).get(id);

    if (!service) {
      return res.status(404).json({ error: 'Serviço não encontrado' });
    }

    // Cliente só pode ver serviços de seus contratos
    if (req.user?.role === 'client' && service.client_id !== req.user.id) {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    // Buscar materiais adicionais do serviço
    const materials = db.prepare(`
      SELECT am.*, u.name as requested_by_name
      FROM additional_materials am
      JOIN users u ON am.requested_by = u.id
      WHERE am.service_id = ?
      ORDER BY am.created_at DESC
    `).all(id);

    res.json({ ...service, materials });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar serviço' });
  }
});

// Atualizar serviço (provider pode atualizar status e adicionar fotos/observações)
router.put('/:id', authorizeRoles('provider', 'manager'), upload.fields([
  { name: 'before_photo', maxCount: 1 },
  { name: 'after_photo', maxCount: 1 }
]), (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { status, observations } = req.body;
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };

    const service = db.prepare('SELECT * FROM services WHERE id = ?').get(id) as any;
    if (!service) {
      return res.status(404).json({ error: 'Serviço não encontrado' });
    }

    // Provider só pode atualizar seus próprios serviços
    if (req.user?.role === 'provider' && service.provider_id !== req.user.id) {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    let before_photo = service.before_photo;
    let after_photo = service.after_photo;

    if (files.before_photo && files.before_photo[0]) {
      before_photo = `/uploads/${files.before_photo[0].filename}`;
    }

    if (files.after_photo && files.after_photo[0]) {
      after_photo = `/uploads/${files.after_photo[0].filename}`;
    }

    // Se o status for "completed" e ainda não tiver completed_date, definir automaticamente
    let completed_date = service.completed_date;
    if (status === 'completed' && !completed_date) {
      completed_date = new Date().toISOString();
    } else if (status && status !== 'completed') {
      // Se mudar de completed para outro status, manter a data de conclusão
      completed_date = service.completed_date;
    }

    db.prepare(`
      UPDATE services
      SET status = COALESCE(?, status),
          observations = COALESCE(?, observations),
          before_photo = COALESCE(?, before_photo),
          after_photo = COALESCE(?, after_photo),
          completed_date = COALESCE(?, completed_date)
      WHERE id = ?
    `).run(status, observations, before_photo, after_photo, completed_date, id);

    const updated = db.prepare('SELECT * FROM services WHERE id = ?').get(id);
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao atualizar serviço' });
  }
});

export default router;





