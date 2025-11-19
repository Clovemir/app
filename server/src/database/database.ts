import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '../../database.json');

interface Database {
  users: any[];
  contracts: any[];
  services: any[];
  additional_materials: any[];
}

let db: Database = {
  users: [],
  contracts: [],
  services: [],
  additional_materials: []
};

// Carregar banco de dados do arquivo
const loadDatabase = () => {
  try {
    if (fs.existsSync(dbPath)) {
      const data = fs.readFileSync(dbPath, 'utf-8');
      db = JSON.parse(data);
    }
  } catch (error) {
    console.error('Erro ao carregar banco de dados:', error);
  }
};

// Salvar banco de dados no arquivo
const saveDatabase = () => {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
  } catch (error) {
    console.error('Erro ao salvar banco de dados:', error);
  }
};

// Inicializar banco de dados
export const initDatabase = async () => {
  loadDatabase();

  // Criar usuário admin padrão (senha: admin123)
  const adminExists = db.users.find(u => u.email === 'admin@paisagismo.com');
  if (!adminExists) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    db.users.push({
      id: uuidv4(),
      name: 'Gerente Admin',
      email: 'admin@paisagismo.com',
      password: hashedPassword,
      role: 'manager',
      phone: null,
      address: null,
      created_at: new Date().toISOString()
    });
    saveDatabase();
  }

  console.log('Banco de dados inicializado com sucesso!');
};

// Helper para fazer JOIN
const joinData = (results: any[], joinType: string, table: string, onField: string, selectFields: string[]) => {
  return results.map(item => {
    const joinedItem = { ...item };
    if (table === 'users') {
      const user = db.users.find(u => u[onField] === item[onField.replace('users.', '')]);
      if (user) {
        selectFields.forEach(field => {
          const fieldName = field.trim().replace('u.', '').replace('u2.', '');
          if (field.includes('as ')) {
            const parts = field.split(' as ');
            const alias = parts[1].trim();
            const sourceField = parts[0].trim().replace('u.', '').replace('u2.', '');
            joinedItem[alias] = user[sourceField] || item[sourceField];
          } else {
            const cleanField = fieldName.replace('users.', '');
            joinedItem[cleanField] = user[cleanField];
          }
        });
      }
    }
    return joinedItem;
  });
};

// Wrapper para simular interface do SQLite
const dbWrapper = {
  prepare: (query: string) => {
    return {
      get: (...params: any[]) => {
        const result = dbWrapper.prepare(query).all(...params);
        return result.length > 0 ? result[0] : null;
      },
      all: (...params: any[]) => {
        let results: any[] = [];
        
        // SELECT FROM users
        if (query.includes('SELECT') && query.includes('FROM users')) {
          if (query.includes('WHERE email = ?')) {
            const user = db.users.find(u => u.email === params[0]);
            return user ? [user] : [];
          }
          if (query.includes('WHERE id = ?')) {
            const user = db.users.find(u => u.id === params[0]);
            return user ? [user] : [];
          }
          if (query.includes("WHERE role = 'client'")) {
            results = db.users.filter(u => u.role === 'client');
          } else if (query.includes("WHERE role = 'provider'")) {
            results = db.users.filter(u => u.role === 'provider');
          } else {
            results = [...db.users];
          }
          
          // Aplicar SELECT fields
          if (query.includes('SELECT id, name, email, phone, address, created_at')) {
            return results.map(u => ({
              id: u.id,
              name: u.name,
              email: u.email,
              phone: u.phone,
              address: u.address,
              created_at: u.created_at
            }));
          }
          return results;
        }
        
        // SELECT FROM contracts com JOIN
        if (query.includes('SELECT') && query.includes('FROM contracts')) {
          if (query.includes('JOIN users')) {
            if (query.includes('WHERE c.client_id = ?')) {
              results = db.contracts
                .filter(c => c.client_id === params[0])
                .map(c => {
                  const client = db.users.find(u => u.id === c.client_id);
                  return {
                    ...c,
                    client_name: client?.name,
                    client_email: client?.email
                  };
                });
            } else {
              results = db.contracts.map(c => {
                const client = db.users.find(u => u.id === c.client_id);
                return {
                  ...c,
                  client_name: client?.name,
                  client_email: client?.email
                };
              });
            }
            // Ordenar por start_date DESC
            if (query.includes('ORDER BY c.start_date DESC')) {
              results.sort((a, b) => new Date(b.start_date).getTime() - new Date(a.start_date).getTime());
            }
            return results;
          }
          
          if (query.includes('WHERE id = ?')) {
            const contract = db.contracts.find(c => c.id === params[0]);
            if (!contract) return [];
            const client = db.users.find(u => u.id === contract.client_id);
            return [{
              ...contract,
              client_name: client?.name,
              client_email: client?.email
            }];
          }
          
          results = [...db.contracts];
          if (query.includes('ORDER BY c.start_date DESC')) {
            results.sort((a, b) => new Date(b.start_date).getTime() - new Date(a.start_date).getTime());
          }
          return results;
        }
        
        // SELECT FROM services com JOIN
        if (query.includes('SELECT') && query.includes('FROM services')) {
          if (query.includes('JOIN contracts') && query.includes('JOIN users')) {
            if (query.includes('WHERE c.client_id = ?')) {
              results = db.services
                .filter(s => {
                  const contract = db.contracts.find(c => c.id === s.contract_id);
                  return contract?.client_id === params[0];
                })
                .map(s => {
                  const contract = db.contracts.find(c => c.id === s.contract_id);
                  const provider = db.users.find(u => u.id === s.provider_id);
                  const client = db.users.find(u => u.id === contract?.client_id);
                  return {
                    ...s,
                    contract_description: contract?.description,
                    provider_name: provider?.name,
                    client_name: client?.name
                  };
                });
            } else if (query.includes('WHERE s.provider_id = ?')) {
              results = db.services
                .filter(s => s.provider_id === params[0])
                .map(s => {
                  const contract = db.contracts.find(c => c.id === s.contract_id);
                  const provider = db.users.find(u => u.id === s.provider_id);
                  const client = db.users.find(u => u.id === contract?.client_id);
                  return {
                    ...s,
                    contract_description: contract?.description,
                    provider_name: provider?.name,
                    client_name: client?.name,
                    client_address: client?.address
                  };
                });
            } else if (query.includes('WHERE s.id = ?')) {
              const service = db.services.find(s => s.id === params[0]);
              if (!service) return [];
              const contract = db.contracts.find(c => c.id === service.contract_id);
              const provider = db.users.find(u => u.id === service.provider_id);
              const client = db.users.find(u => u.id === contract?.client_id);
              return [{
                ...service,
                contract_description: contract?.description,
                client_id: contract?.client_id,
                provider_name: provider?.name,
                client_name: client?.name,
                client_address: client?.address
              }];
            } else {
              results = db.services.map(s => {
                const contract = db.contracts.find(c => c.id === s.contract_id);
                const provider = db.users.find(u => u.id === s.provider_id);
                const client = db.users.find(u => u.id === contract?.client_id);
                return {
                  ...s,
                  contract_description: contract?.description,
                  provider_name: provider?.name,
                  client_name: client?.name
                };
              });
            }
            
            // Aplicar filtros adicionais
            if (query.includes('AND s.scheduled_date >= ?')) {
              const dateIndex = query.indexOf('AND s.scheduled_date >= ?');
              const paramIndex = query.substring(0, dateIndex).split('?').length - 1;
              if (params[paramIndex]) {
                results = results.filter(s => new Date(s.scheduled_date) >= new Date(params[paramIndex]));
              }
            }
            if (query.includes('AND s.scheduled_date <= ?')) {
              const dateIndex = query.indexOf('AND s.scheduled_date <= ?');
              const paramIndex = query.substring(0, dateIndex).split('?').length - 1;
              if (params[paramIndex]) {
                results = results.filter(s => new Date(s.scheduled_date) <= new Date(params[paramIndex]));
              }
            }
            if (query.includes('AND s.status = ?')) {
              const statusIndex = query.indexOf('AND s.status = ?');
              const paramIndex = query.substring(0, statusIndex).split('?').length - 1;
              if (params[paramIndex]) {
                results = results.filter(s => s.status === params[paramIndex]);
              }
            }
            
            if (query.includes('ORDER BY s.scheduled_date DESC')) {
              results.sort((a, b) => new Date(b.scheduled_date).getTime() - new Date(a.scheduled_date).getTime());
            }
            if (query.includes('ORDER BY s.created_at DESC')) {
              results.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
            }
            if (query.includes('LIMIT 10')) {
              results = results.slice(0, 10);
            }
            return results;
          }
          
          if (query.includes('WHERE id = ?')) {
            const service = db.services.find(s => s.id === params[0]);
            return service ? [service] : [];
          }
          
          return [...db.services];
        }
        
        // SELECT FROM additional_materials com JOIN
        if (query.includes('SELECT') && query.includes('FROM additional_materials')) {
          if (query.includes('JOIN users') && query.includes('JOIN services')) {
            if (query.includes('WHERE am.service_id = ?')) {
              results = db.additional_materials
                .filter(m => m.service_id === params[0])
                .map(m => {
                  const user = db.users.find(u => u.id === m.requested_by);
                  return {
                    ...m,
                    requested_by_name: user?.name
                  };
                });
            } else {
              results = db.additional_materials.map(m => {
                const user = db.users.find(u => u.id === m.requested_by);
                const service = db.services.find(s => s.id === m.service_id);
                const contract = service ? db.contracts.find(c => c.id === service.contract_id) : null;
                return {
                  ...m,
                  requested_by_name: user?.name,
                  service_id: service?.id,
                  scheduled_date: service?.scheduled_date,
                  contract_description: contract?.description
                };
              });
            }
            
            if (query.includes('ORDER BY am.created_at DESC')) {
              results.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
            }
            return results;
          }
          
          if (query.includes('WHERE am.status = ?')) {
            results = db.additional_materials.filter(m => m.status === params[0]);
          } else {
            results = [...db.additional_materials];
          }
          
          if (query.includes('ORDER BY am.created_at DESC')) {
            results.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
          }
          return results;
        }
        
        // Queries de agregação para relatórios
        if (query.includes('SELECT status, COUNT(*) as count')) {
          if (query.includes('FROM services')) {
            const statusCounts: any = {};
            db.services.forEach(s => {
              statusCounts[s.status] = (statusCounts[s.status] || 0) + 1;
            });
            return Object.entries(statusCounts).map(([status, count]) => ({ status, count }));
          }
          if (query.includes('FROM contracts')) {
            const statusCounts: any = {};
            db.contracts.forEach(c => {
              statusCounts[c.status] = (statusCounts[c.status] || 0) + 1;
            });
            return Object.entries(statusCounts).map(([status, count]) => ({ status, count }));
          }
          if (query.includes('FROM additional_materials')) {
            const statusCounts: any = {};
            db.additional_materials.forEach(m => {
              statusCounts[m.status] = (statusCounts[m.status] || 0) + 1;
            });
            return Object.entries(statusCounts).map(([status, count]) => ({ status, count }));
          }
        }
        
        // SELECT com GROUP BY para contratos
        if (query.includes('SELECT c.*') && query.includes('GROUP BY c.id')) {
          results = db.contracts.map(c => {
            const client = db.users.find(u => u.id === c.client_id);
            const totalServices = db.services.filter(s => s.contract_id === c.id).length;
            const completedServices = db.services.filter(s => s.contract_id === c.id && s.status === 'completed').length;
            return {
              ...c,
              client_name: client?.name,
              total_services: totalServices,
              completed_services: completedServices
            };
          });
          if (query.includes('ORDER BY c.start_date DESC')) {
            results.sort((a, b) => new Date(b.start_date).getTime() - new Date(a.start_date).getTime());
          }
          return results;
        }
        
        return [];
      },
      run: (...params: any[]) => {
        // INSERT INTO users
        if (query.includes('INSERT INTO users')) {
          const id = params[0];
          const name = params[1];
          const email = params[2];
          const password = params[3];
          const role = params[4];
          const phone = params[5] || null;
          const address = params[6] || null;
          
          db.users.push({
            id,
            name,
            email,
            password,
            role,
            phone,
            address,
            created_at: new Date().toISOString()
          });
          saveDatabase();
          return { lastInsertRowid: db.users.length - 1 };
        }
        
        // INSERT INTO contracts
        if (query.includes('INSERT INTO contracts')) {
          const id = params[0];
          const client_id = params[1];
          const description = params[2];
          const maintenance_period_days = params[3];
          const start_date = params[4];
          const end_date = params[5] || null;
          const status = params[6] || 'active';
          
          db.contracts.push({
            id,
            client_id,
            description,
            maintenance_period_days,
            start_date,
            end_date,
            status,
            created_at: new Date().toISOString()
          });
          saveDatabase();
          return { lastInsertRowid: db.contracts.length - 1 };
        }
        
        // INSERT INTO services
        if (query.includes('INSERT INTO services')) {
          const id = params[0];
          const contract_id = params[1];
          const provider_id = params[2];
          const scheduled_date = params[3];
          const status = params[4] || 'scheduled';
          
          db.services.push({
            id,
            contract_id,
            provider_id,
            scheduled_date,
            status,
            completed_date: null,
            observations: null,
            before_photo: null,
            after_photo: null,
            created_at: new Date().toISOString()
          });
          saveDatabase();
          return { lastInsertRowid: db.services.length - 1 };
        }
        
        // INSERT INTO additional_materials
        if (query.includes('INSERT INTO additional_materials')) {
          const id = params[0];
          const service_id = params[1];
          const description = params[2];
          const quantity = params[3] || null;
          const unit = params[4] || null;
          const status = params[5] || 'requested';
          const requested_by = params[6] || params[5];
          
          db.additional_materials.push({
            id,
            service_id,
            description,
            quantity,
            unit,
            status,
            requested_by,
            created_at: new Date().toISOString()
          });
          saveDatabase();
          return { lastInsertRowid: db.additional_materials.length - 1 };
        }
        
        // UPDATE contracts
        if (query.includes('UPDATE contracts')) {
          const id = params[params.length - 1];
          const contract = db.contracts.find(c => c.id === id);
          if (contract) {
            if (params[0] !== null && params[0] !== undefined) contract.description = params[0];
            if (params[1] !== null && params[1] !== undefined) contract.maintenance_period_days = params[1];
            if (params[2] !== null && params[2] !== undefined) contract.start_date = params[2];
            if (params[3] !== undefined) contract.end_date = params[3];
            if (params[4] !== null && params[4] !== undefined) contract.status = params[4];
            saveDatabase();
          }
          return { changes: contract ? 1 : 0 };
        }
        
        // UPDATE services
        if (query.includes('UPDATE services')) {
          const id = params[params.length - 1];
          const service = db.services.find(s => s.id === id);
          if (service) {
            if (params[0] !== null && params[0] !== undefined) service.status = params[0];
            if (params[1] !== null && params[1] !== undefined) service.observations = params[1];
            if (params[2] !== null && params[2] !== undefined) service.before_photo = params[2];
            if (params[3] !== null && params[3] !== undefined) service.after_photo = params[3];
            if (params[4] !== null && params[4] !== undefined) service.completed_date = params[4];
            saveDatabase();
          }
          return { changes: service ? 1 : 0 };
        }
        
        // UPDATE additional_materials
        if (query.includes('UPDATE additional_materials')) {
          const status = params[0];
          const id = params[1];
          const material = db.additional_materials.find(m => m.id === id);
          if (material) {
            material.status = status;
            saveDatabase();
          }
          return { changes: material ? 1 : 0 };
        }
        
        return { changes: 0 };
      }
    };
  },
  exec: (query: string) => {
    // Para CREATE TABLE, não fazemos nada pois usamos JSON
    return true;
  }
};

export default dbWrapper as any;
