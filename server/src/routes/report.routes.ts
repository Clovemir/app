import express from 'express';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { authorizeRoles } from '../middleware/auth.middleware.js';
import db from '../database/database.js';

const router = express.Router();

// Todos os relatórios são apenas para manager
router.use(authorizeRoles('manager'));

// Relatório geral de serviços
router.get('/services', (req, res) => {
  try {
    const { start_date, end_date, status } = req.query;

    let query = `
      SELECT s.*, 
             c.description as contract_description,
             u.name as provider_name,
             u2.name as client_name
      FROM services s
      JOIN contracts c ON s.contract_id = c.id
      JOIN users u ON s.provider_id = u.id
      JOIN users u2 ON c.client_id = u2.id
      WHERE 1=1
    `;

    const params: any[] = [];

    if (start_date) {
      query += ' AND s.scheduled_date >= ?';
      params.push(start_date);
    }

    if (end_date) {
      query += ' AND s.scheduled_date <= ?';
      params.push(end_date);
    }

    if (status) {
      query += ' AND s.status = ?';
      params.push(status);
    }

    query += ' ORDER BY s.scheduled_date DESC';

    // Para o wrapper JSON, precisamos passar os parâmetros na ordem correta
    const allServices = db.prepare(`
      SELECT s.*, 
             c.description as contract_description,
             u.name as provider_name,
             u2.name as client_name
      FROM services s
      JOIN contracts c ON s.contract_id = c.id
      JOIN users u ON s.provider_id = u.id
      JOIN users u2 ON c.client_id = u2.id
      ORDER BY s.scheduled_date DESC
    `).all();
    
    // Aplicar filtros manualmente
    let services = allServices;
    if (start_date) {
      services = services.filter((s: any) => new Date(s.scheduled_date) >= new Date(start_date as string));
    }
    if (end_date) {
      services = services.filter((s: any) => new Date(s.scheduled_date) <= new Date(end_date as string));
    }
    if (status) {
      services = services.filter((s: any) => s.status === status);
    }

    // Estatísticas
    const stats = {
      total: services.length,
      scheduled: services.filter((s: any) => s.status === 'scheduled').length,
      in_progress: services.filter((s: any) => s.status === 'in_progress').length,
      completed: services.filter((s: any) => s.status === 'completed').length,
      cancelled: services.filter((s: any) => s.status === 'cancelled').length
    };

    res.json({ services, stats });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao gerar relatório' });
  }
});

// Relatório de contratos
router.get('/contracts', (req, res) => {
  try {
    // Para o wrapper JSON, buscar todos os contratos e calcular
    const allContracts = db.prepare(`
      SELECT c.*, u.name as client_name
      FROM contracts c
      JOIN users u ON c.client_id = u.id
      ORDER BY c.start_date DESC
    `).all();
    
    const contracts = allContracts.map((c: any) => {
      const allServices = db.prepare(`
        SELECT * FROM services WHERE contract_id = ?
      `).all(c.id);
      const completedServices = allServices.filter((s: any) => s.status === 'completed');
      return {
        ...c,
        total_services: allServices.length,
        completed_services: completedServices.length
      };
    });

    const stats = {
      total: contracts.length,
      active: contracts.filter((c: any) => c.status === 'active').length,
      inactive: contracts.filter((c: any) => c.status === 'inactive').length,
      suspended: contracts.filter((c: any) => c.status === 'suspended').length
    };

    res.json({ contracts, stats });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao gerar relatório' });
  }
});

// Relatório de materiais adicionais
router.get('/materials', (req, res) => {
  try {
    const { status } = req.query;

    let query = `
      SELECT am.*, 
             u.name as requested_by_name,
             s.id as service_id,
             s.scheduled_date,
             c.description as contract_description
      FROM additional_materials am
      JOIN users u ON am.requested_by = u.id
      JOIN services s ON am.service_id = s.id
      JOIN contracts c ON s.contract_id = c.id
      WHERE 1=1
    `;

    const params: any[] = [];

    // Para o wrapper JSON, buscar todos e filtrar
    const allMaterials = db.prepare(`
      SELECT am.*, 
             u.name as requested_by_name,
             s.id as service_id,
             s.scheduled_date,
             c.description as contract_description
      FROM additional_materials am
      JOIN users u ON am.requested_by = u.id
      JOIN services s ON am.service_id = s.id
      JOIN contracts c ON s.contract_id = c.id
      ORDER BY am.created_at DESC
    `).all();
    
    let materials = allMaterials;
    if (status) {
      materials = materials.filter((m: any) => m.status === status);
    }

    const stats = {
      total: materials.length,
      requested: materials.filter((m: any) => m.status === 'requested').length,
      approved: materials.filter((m: any) => m.status === 'approved').length,
      rejected: materials.filter((m: any) => m.status === 'rejected').length,
      delivered: materials.filter((m: any) => m.status === 'delivered').length
    };

    res.json({ materials, stats });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao gerar relatório' });
  }
});

// Dashboard geral
router.get('/dashboard', (req, res) => {
  try {
    const services = db.prepare(`
      SELECT status, COUNT(*) as count
      FROM services
      GROUP BY status
    `).all();

    const contracts = db.prepare(`
      SELECT status, COUNT(*) as count
      FROM contracts
      GROUP BY status
    `).all();

    const materials = db.prepare(`
      SELECT status, COUNT(*) as count
      FROM additional_materials
      GROUP BY status
    `).all();

    const recentServices = db.prepare(`
      SELECT s.*, 
             c.description as contract_description,
             u.name as provider_name,
             u2.name as client_name
      FROM services s
      JOIN contracts c ON s.contract_id = c.id
      JOIN users u ON s.provider_id = u.id
      JOIN users u2 ON c.client_id = u2.id
      ORDER BY s.created_at DESC
      LIMIT 10
    `).all();

    res.json({
      services: services.reduce((acc: any, s: any) => {
        acc[s.status] = s.count;
        return acc;
      }, {}),
      contracts: contracts.reduce((acc: any, c: any) => {
        acc[c.status] = c.count;
        return acc;
      }, {}),
      materials: materials.reduce((acc: any, m: any) => {
        acc[m.status] = m.count;
        return acc;
      }, {}),
      recentServices
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao gerar dashboard' });
  }
});

export default router;

