import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { format } from 'date-fns';
import { FiFileText, FiGrid, FiCamera } from 'react-icons/fi';
import Layout from '../components/Layout';
import { TabList } from '../components/TabList';
import { Badge } from '../components/Badge';
import { Loading } from '../components/Loading';
import { SearchInput } from '../components/SearchInput';

interface Contract {
  id: string;
  description: string;
  maintenance_period_days: number;
  start_date: string;
  end_date?: string;
  status: string;
  client_name?: string;
}

interface Service {
  id: string;
  contract_id: string;
  scheduled_date: string;
  completed_date?: string;
  status: string;
  observations?: string;
  before_photo?: string;
  after_photo?: string;
  contract_description: string;
  provider_name: string;
}

const ClientDashboard = () => {
  const { user, logout } = useAuth();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'contracts' | 'services'>('contracts');
  const [filterMonth, setFilterMonth] = useState<string>('');
  const [filterYear, setFilterYear] = useState<string>('');
  const [showCompletedOnly, setShowCompletedOnly] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (activeTab === 'services') {
      fetchServices();
    }
  }, [filterMonth, filterYear, showCompletedOnly, activeTab]);

  const fetchData = async () => {
    try {
      const contractsRes = await api.get('/contracts');
      setContracts(contractsRes.data);
      if (activeTab === 'services') {
        await fetchServices();
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchServices = async () => {
    try {
      const params = new URLSearchParams();
      if (filterMonth) params.append('month', filterMonth);
      if (filterYear) params.append('year', filterYear);
      if (showCompletedOnly) params.append('status', 'completed');
      
      const response = await api.get(`/services?${params.toString()}`);
      setServices(response.data);
      return response;
    } catch (error) {
      console.error('Erro ao carregar serviços:', error);
      throw error;
    }
  };

  useEffect(() => {
    if (activeTab === 'services') {
      fetchServices();
    }
  }, [filterMonth, filterYear, showCompletedOnly, activeTab]);

  const getStatusBadge = (status: string): 'success' | 'warning' | 'info' | 'danger' | 'secondary' => {
    const badges: { [key: string]: 'success' | 'warning' | 'info' | 'danger' | 'secondary' } = {
      scheduled: 'info',
      in_progress: 'warning',
      completed: 'success',
      cancelled: 'danger',
      active: 'success',
      inactive: 'secondary',
      suspended: 'warning'
    };
    return badges[status] || 'secondary';
  };

  const getStatusText = (status: string) => {
    const texts: { [key: string]: string } = {
      scheduled: 'Agendado',
      in_progress: 'Em Andamento',
      completed: 'Concluído',
      cancelled: 'Cancelado',
      active: 'Ativo',
      inactive: 'Inativo',
      suspended: 'Suspenso'
    };
    return texts[status] || status;
  };

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortData = <T extends any>(data: T[], key: string, direction: 'asc' | 'desc'): T[] => {
    return [...data].sort((a, b) => {
      const aVal = (a as any)[key];
      const bVal = (b as any)[key];
      
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return direction === 'asc' 
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      
      if (aVal instanceof Date || (typeof aVal === 'string' && aVal.match(/^\d{4}-\d{2}-\d{2}/))) {
        const aDate = new Date(aVal);
        const bDate = new Date(bVal);
        return direction === 'asc' 
          ? aDate.getTime() - bDate.getTime()
          : bDate.getTime() - aDate.getTime();
      }
      
      return direction === 'asc' 
        ? (aVal > bVal ? 1 : -1)
        : (aVal < bVal ? 1 : -1);
    });
  };

  if (loading) {
    return (
      <Layout user={user!} onLogout={logout}>
        <Loading />
      </Layout>
    );
  }

  return (
    <Layout user={user!} onLogout={logout}>
      <div className="page-header">
        <h1>Bem-vindo, {user?.name}! 👋</h1>
        <p>Acompanhe seus contratos e serviços de manutenção</p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Contratos Ativos</h3>
          <div className="value">{contracts.filter(c => c.status === 'active').length}</div>
        </div>
        <div className="stat-card">
          <h3>Serviços Agendados</h3>
          <div className="value">{services.filter(s => s.status === 'scheduled').length}</div>
        </div>
        <div className="stat-card">
          <h3>Serviços Concluídos</h3>
          <div className="value">{services.filter(s => s.status === 'completed').length}</div>
        </div>
        <div className="stat-card">
          <h3>Total de Serviços</h3>
          <div className="value">{services.length}</div>
        </div>
      </div>

      {/* Info Card */}
      {services.filter(s => s.status === 'scheduled').length > 0 && (
        <div className="info-card">
          <span style={{ fontSize: '24px' }}>ℹ️</span>
          <div>
            <strong style={{ color: 'var(--color-info)' }}>Você tem {services.filter(s => s.status === 'scheduled').length} serviço(s) agendado(s)</strong>
            <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: 'var(--color-text-secondary)' }}>
              Acompanhe o status na aba "Meus Serviços"
            </p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <TabList
        tabs={[
          { id: 'contracts', label: 'Meus Contratos', icon: <FiFileText /> },
          { id: 'services', label: 'Meus Serviços', icon: <FiGrid /> }
        ]}
        activeTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab as 'contracts' | 'services')}
      />

      {/* Contracts Tab */}
      {activeTab === 'contracts' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
            <h2 style={{ margin: 0 }}>Meus Contratos</h2>
            <SearchInput
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Buscar contratos..."
            />
          </div>
          {contracts.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><FiFileText size={64} /></div>
              <h3>Nenhum contrato encontrado</h3>
              <p>Seus contratos aparecerão aqui quando forem criados.</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Descrição</th>
                    <th>Período de Manutenção</th>
                    <th>Data Início</th>
                    <th>Data Término</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {contracts
                    .filter((contract) => {
                      if (!searchTerm) return true;
                      const search = searchTerm.toLowerCase();
                      return contract.description?.toLowerCase().includes(search);
                    })
                    .map((contract) => (
                    <tr key={contract.id}>
                      <td style={{ fontWeight: 500 }}>{contract.description}</td>
                      <td>A cada {contract.maintenance_period_days} dias</td>
                      <td>{format(new Date(contract.start_date), "dd/MM/yyyy")}</td>
                      <td>{contract.end_date ? format(new Date(contract.end_date), "dd/MM/yyyy") : '-'}</td>
                      <td>
                        <Badge variant={getStatusBadge(contract.status)}>
                          {getStatusText(contract.status)}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Services Tab */}
      {activeTab === 'services' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
            <h2 style={{ margin: 0 }}>Meus Serviços</h2>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <SearchInput
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="Buscar serviços..."
                className=""
              />
              <div className="form-group" style={{ minWidth: '120px', marginBottom: 0 }}>
                <label style={{ fontSize: '12px' }}>Mês</label>
                <select
                  value={filterMonth}
                  onChange={(e) => setFilterMonth(e.target.value)}
                  style={{ width: '100%', padding: '8px', fontSize: '13px' }}
                >
                  <option value="">Todos</option>
                  {Array.from({ length: 12 }, (_, i) => {
                    const month = String(i + 1).padStart(2, '0');
                    const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
                    return (
                      <option key={month} value={month}>{monthNames[i]}</option>
                    );
                  })}
                </select>
              </div>
              <div className="form-group" style={{ minWidth: '100px', marginBottom: 0 }}>
                <label style={{ fontSize: '12px' }}>Ano</label>
                <select
                  value={filterYear}
                  onChange={(e) => setFilterYear(e.target.value)}
                  style={{ width: '100%', padding: '8px', fontSize: '13px' }}
                >
                  <option value="">Todos</option>
                  {Array.from({ length: 5 }, (_, i) => {
                    const year = new Date().getFullYear() - i;
                    return <option key={year} value={year}>{year}</option>;
                  })}
                </select>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: 0 }}>
                <input
                  type="checkbox"
                  id="completedOnly"
                  checked={showCompletedOnly}
                  onChange={(e) => setShowCompletedOnly(e.target.checked)}
                  style={{ cursor: 'pointer' }}
                />
                <label htmlFor="completedOnly" style={{ fontSize: '13px', cursor: 'pointer', margin: 0 }}>
                  Apenas concluídos
                </label>
              </div>
            </div>
          </div>
          {services.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><FiGrid size={64} /></div>
              <h3>Nenhum serviço encontrado</h3>
              <p>Seus serviços aparecerão aqui quando forem agendados.</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Contrato</th>
                    <th>Data Agendada</th>
                    <th>Data Conclusão</th>
                    <th>Prestador</th>
                    <th>Status</th>
                    <th>Fotos</th>
                    <th>Observações</th>
                  </tr>
                </thead>
                <tbody>
                  {(sortConfig 
                    ? sortData(
                        services.filter((service) => {
                          if (!searchTerm) return true;
                          const search = searchTerm.toLowerCase();
                          return (
                            service.contract_description?.toLowerCase().includes(search) ||
                            service.provider_name?.toLowerCase().includes(search) ||
                            service.observations?.toLowerCase().includes(search)
                          );
                        }),
                        sortConfig.key,
                        sortConfig.direction
                      )
                    : services.filter((service) => {
                        if (!searchTerm) return true;
                        const search = searchTerm.toLowerCase();
                        return (
                          service.contract_description?.toLowerCase().includes(search) ||
                          service.provider_name?.toLowerCase().includes(search) ||
                          service.observations?.toLowerCase().includes(search)
                        );
                      })
                  ).map((service) => (
                    <tr key={service.id}>
                      <td style={{ fontWeight: 500 }}>{service.contract_description}</td>
                      <td>{format(new Date(service.scheduled_date), "dd/MM/yyyy")}</td>
                      <td>
                        {service.completed_date 
                          ? format(new Date(service.completed_date), "dd/MM/yyyy")
                          : <span style={{ color: 'var(--color-text-secondary)' }}>-</span>
                        }
                      </td>
                      <td>{service.provider_name}</td>
                      <td>
                        <Badge variant={getStatusBadge(service.status)}>
                          {getStatusText(service.status)}
                        </Badge>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          {service.before_photo && (
                            <a 
                              href={`http://localhost:3001${service.before_photo}`} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              style={{
                                padding: '4px 12px',
                                background: 'var(--color-secondary)',
                                color: 'var(--color-text-primary)',
                                borderRadius: '6px',
                                textDecoration: 'none',
                                fontSize: '12px',
                                fontWeight: 500,
                                transition: 'all var(--transition-fast)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px'
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.background = 'var(--color-primary)';
                                e.currentTarget.style.color = '#FFFFFF';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'var(--color-secondary)';
                                e.currentTarget.style.color = 'var(--color-text-primary)';
                              }}
                            >
                              <FiCamera size={14} />
                              Antes
                            </a>
                          )}
                          {service.after_photo && (
                            <a 
                              href={`http://localhost:3001${service.after_photo}`} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              style={{
                                padding: '4px 12px',
                                background: 'var(--color-secondary)',
                                color: 'var(--color-text-primary)',
                                borderRadius: '6px',
                                textDecoration: 'none',
                                fontSize: '12px',
                                fontWeight: 500,
                                transition: 'all var(--transition-fast)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px'
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.background = 'var(--color-primary)';
                                e.currentTarget.style.color = '#FFFFFF';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'var(--color-secondary)';
                                e.currentTarget.style.color = 'var(--color-text-primary)';
                              }}
                            >
                              <FiCamera size={14} />
                              Depois
                            </a>
                          )}
                          {!service.before_photo && !service.after_photo && (
                            <span style={{ color: 'var(--color-text-secondary)', fontSize: '13px' }}>-</span>
                          )}
                        </div>
                      </td>
                      <td>
                        {service.observations ? (
                          <span style={{ fontSize: '13px', color: 'var(--color-text-primary)' }}>
                            {service.observations}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--color-text-secondary)', fontSize: '13px' }}>-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </Layout>
  );
};

export default ClientDashboard;
