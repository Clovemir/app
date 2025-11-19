import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { format } from 'date-fns';
import { 
  FiBarChart2, 
  FiUsers, 
  FiFileText, 
  FiGrid, 
  FiPackage, 
  FiPlus, 
  FiSave,
  FiCheck,
  FiX,
  FiCamera
} from 'react-icons/fi';
import Layout from '../components/Layout';
import { TabList } from '../components/TabList';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Loading } from '../components/Loading';
import { useToast } from '../components/Toast';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { SearchInput } from '../components/SearchInput';

interface DashboardData {
  services: any;
  contracts: any;
  materials: any;
  recentServices: any[];
}

const ManagerDashboard = () => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const [showConfirmMaterial, setShowConfirmMaterial] = useState<{ id: string; status: string } | null>(null);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'contracts' | 'services' | 'materials' | 'clients' | 'history'>('dashboard');
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [historyMonth, setHistoryMonth] = useState<string>('');
  const [historyYear, setHistoryYear] = useState<string>('');
  const [clientHistory, setClientHistory] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState<{ [key: string]: string }>({
    clients: '',
    contracts: '',
    services: '',
    materials: ''
  });
  const [loading, setLoading] = useState(true);
  const [showContractModal, setShowContractModal] = useState(false);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [contractForm, setContractForm] = useState({
    client_id: '',
    description: '',
    maintenance_period_days: '',
    start_date: '',
    end_date: ''
  });
  const [serviceForm, setServiceForm] = useState({
    contract_id: '',
    provider_id: '',
    scheduled_date: ''
  });
  const [clients, setClients] = useState<any[]>([]);
  const [providers, setProviders] = useState<any[]>([]);
  const [contracts, setContracts] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);

  const fetchClientHistory = async () => {
    if (!selectedClientId) {
      setClientHistory([]);
      return;
    }
    try {
      const params = new URLSearchParams();
      if (historyMonth) params.append('month', historyMonth);
      if (historyYear) params.append('year', historyYear);
      params.append('status', 'completed');
      
      const response = await api.get(`/services/history/${selectedClientId}?${params.toString()}`);
      setClientHistory(response.data);
    } catch (error) {
      console.error('Erro ao carregar histórico:', error);
      setClientHistory([]);
    }
  };

  useEffect(() => {
    fetchDashboard();
    if (activeTab === 'clients') fetchClients();
    if (activeTab === 'contracts') fetchContracts();
    if (activeTab === 'services') fetchServices();
    if (activeTab === 'materials') fetchMaterials();
    if (activeTab === 'history') {
      fetchClients();
      if (selectedClientId) fetchClientHistory();
    }
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'history' && selectedClientId) {
      fetchClientHistory();
    }
  }, [selectedClientId, historyMonth, historyYear]);

  const fetchDashboard = async () => {
    try {
      const response = await api.get('/reports/dashboard');
      setDashboard(response.data);
    } catch (error) {
      console.error('Erro ao carregar dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchClients = async () => {
    try {
      const response = await api.get('/clients');
      setClients(response.data);
    } catch (error) {
      console.error('Erro ao carregar clientes:', error);
    }
  };

  const fetchContracts = async () => {
    try {
      const response = await api.get('/contracts');
      setContracts(response.data);
    } catch (error) {
      console.error('Erro ao carregar contratos:', error);
    }
  };

  const fetchServices = async () => {
    try {
      const response = await api.get('/services');
      setServices(response.data);
      const providersRes = await api.get('/clients/providers/list');
      setProviders(providersRes.data || []);
    } catch (error) {
      console.error('Erro ao carregar serviços:', error);
    }
  };

  const fetchMaterials = async () => {
    try {
      const response = await api.get('/materials');
      setMaterials(response.data);
    } catch (error) {
      console.error('Erro ao carregar materiais:', error);
    }
  };

  const handleCreateContract = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validações no frontend
    if (!contractForm.client_id) {
      showToast('Selecione um cliente', 'error');
      return;
    }
    if (!contractForm.description || contractForm.description.trim().length < 5) {
      showToast('Descrição deve ter pelo menos 5 caracteres', 'error');
      return;
    }
    if (!contractForm.maintenance_period_days || parseInt(contractForm.maintenance_period_days) < 1) {
      showToast('Período de manutenção deve ser pelo menos 1 dia', 'error');
      return;
    }
    if (!contractForm.start_date) {
      showToast('Data de início é obrigatória', 'error');
      return;
    }
    if (contractForm.end_date && new Date(contractForm.end_date) <= new Date(contractForm.start_date)) {
      showToast('Data de término deve ser posterior à data de início', 'error');
      return;
    }

    try {
      await api.post('/contracts', contractForm);
      setShowContractModal(false);
      setContractForm({ client_id: '', description: '', maintenance_period_days: '', start_date: '', end_date: '' });
      fetchContracts();
      showToast('Contrato criado com sucesso!', 'success');
    } catch (error: any) {
      showToast(error.response?.data?.error || 'Erro ao criar contrato', 'error');
    }
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validações no frontend
    if (!serviceForm.contract_id) {
      showToast('Selecione um contrato', 'error');
      return;
    }
    if (!serviceForm.provider_id) {
      showToast('Selecione um prestador', 'error');
      return;
    }
    if (!serviceForm.scheduled_date) {
      showToast('Data agendada é obrigatória', 'error');
      return;
    }
    if (new Date(serviceForm.scheduled_date) < new Date()) {
      showToast('Data agendada não pode ser no passado', 'error');
      return;
    }

    try {
      await api.post('/services', serviceForm);
      setShowServiceModal(false);
      setServiceForm({ contract_id: '', provider_id: '', scheduled_date: '' });
      fetchServices();
      showToast('Serviço criado com sucesso!', 'success');
    } catch (error: any) {
      showToast(error.response?.data?.error || 'Erro ao criar serviço', 'error');
    }
  };

  const handleMaterialStatus = (materialId: string, status: string) => {
    setShowConfirmMaterial({ id: materialId, status });
  };

  const confirmMaterialStatus = async () => {
    if (!showConfirmMaterial) return;
    
    try {
      await api.put(`/materials/${showConfirmMaterial.id}`, { status: showConfirmMaterial.status });
      fetchMaterials();
      showToast(
        showConfirmMaterial.status === 'approved' 
          ? 'Material aprovado com sucesso!' 
          : 'Material rejeitado.',
        showConfirmMaterial.status === 'approved' ? 'success' : 'info'
      );
      setShowConfirmMaterial(null);
    } catch (error: any) {
      showToast(error.response?.data?.error || 'Erro ao atualizar status', 'error');
    }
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
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <FiBarChart2 size={32} />
          Dashboard - Gerente de Produção
        </h1>
        <p>Visão geral do sistema e gerenciamento completo</p>
      </div>

      {/* Tabs */}
      <TabList
        tabs={[
          { id: 'dashboard', label: 'Dashboard', icon: <FiBarChart2 /> },
          { id: 'clients', label: 'Clientes', icon: <FiUsers /> },
          { id: 'contracts', label: 'Contratos', icon: <FiFileText /> },
          { id: 'services', label: 'Serviços', icon: <FiGrid /> },
          { id: 'materials', label: 'Materiais', icon: <FiPackage /> },
          { id: 'history', label: 'Histórico', icon: <FiFileText /> }
        ]}
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab as any);
          if (tab === 'history') {
            fetchClients();
          }
        }}
      />

      {activeTab === 'dashboard' && dashboard && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Serviços Agendados</h3>
              <div className="value">{dashboard.services.scheduled || 0}</div>
            </div>
            <div className="stat-card">
              <h3>Serviços em Andamento</h3>
              <div className="value">{dashboard.services.in_progress || 0}</div>
            </div>
            <div className="stat-card">
              <h3>Serviços Concluídos</h3>
              <div className="value">{dashboard.services.completed || 0}</div>
            </div>
            <div className="stat-card">
              <h3>Contratos Ativos</h3>
              <div className="value">{dashboard.contracts.active || 0}</div>
            </div>
          </div>

          {/* Alertas importantes */}
          {dashboard.services.scheduled > 0 && (
            <div className="info-card warning" style={{ marginBottom: '24px' }}>
              <span style={{ fontSize: '24px' }}>📋</span>
              <div>
                <strong style={{ color: 'var(--color-warning)' }}>
                  {dashboard.services.scheduled} serviço(s) agendado(s) precisam ser atribuídos
                </strong>
                <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: 'var(--color-text-secondary)' }}>
                  Verifique a aba "Serviços" para gerenciar
                </p>
              </div>
            </div>
          )}

          <div className="card">
            <h2>Serviços Recentes</h2>
            {dashboard.recentServices.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon"><FiGrid size={64} /></div>
                <h3>Nenhum serviço recente</h3>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Cliente</th>
                      <th>Prestador</th>
                      <th>Data</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.recentServices.map((service: any) => (
                      <tr key={service.id}>
                        <td style={{ fontWeight: 500 }}>{service.client_name}</td>
                        <td>{service.provider_name}</td>
                        <td>{format(new Date(service.scheduled_date), "dd/MM/yyyy")}</td>
                        <td>
                          <Badge variant={service.status === 'completed' ? 'success' : 'info'}>
                            {service.status === 'completed' ? 'Concluído' : service.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {activeTab === 'clients' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
            <h2 style={{ margin: 0 }}>Clientes</h2>
            <SearchInput
              value={searchTerm.clients}
              onChange={(value) => setSearchTerm({ ...searchTerm, clients: value })}
              placeholder="Buscar por nome, email..."
            />
          </div>
          {clients.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><FiUsers size={64} /></div>
              <h3>Nenhum cliente cadastrado</h3>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Email</th>
                    <th>Telefone</th>
                    <th>Endereço</th>
                  </tr>
                </thead>
                <tbody>
                  {clients
                    .filter((client) => {
                      if (!searchTerm.clients) return true;
                      const search = searchTerm.clients.toLowerCase();
                      return (
                        client.name?.toLowerCase().includes(search) ||
                        client.email?.toLowerCase().includes(search) ||
                        client.phone?.toLowerCase().includes(search) ||
                        client.address?.toLowerCase().includes(search)
                      );
                    })
                    .map((client) => (
                    <tr key={client.id}>
                      <td style={{ fontWeight: 500 }}>{client.name}</td>
                      <td>{client.email}</td>
                      <td>{client.phone || '-'}</td>
                      <td>{client.address || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'contracts' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
            <h2 style={{ margin: 0 }}>Contratos</h2>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
              <SearchInput
                value={searchTerm.contracts}
                onChange={(value) => setSearchTerm({ ...searchTerm, contracts: value })}
                placeholder="Buscar contratos..."
              />
            <Button 
              variant="primary" 
              icon={<FiPlus size={18} />}
              onClick={() => {
                fetchClients();
                setShowContractModal(true);
              }}
            >
              Novo Contrato
            </Button>
          </div>
          </div>
          {contracts.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><FiFileText size={64} /></div>
              <h3>Nenhum contrato encontrado</h3>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Cliente</th>
                    <th>Descrição</th>
                    <th>Período</th>
                    <th>Data Início</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {contracts
                    .filter((contract) => {
                      if (!searchTerm.contracts) return true;
                      const search = searchTerm.contracts.toLowerCase();
                      return (
                        contract.description?.toLowerCase().includes(search) ||
                        contract.client_name?.toLowerCase().includes(search)
                      );
                    })
                    .map((contract) => (
                    <tr key={contract.id}>
                      <td style={{ fontWeight: 500 }}>{contract.client_name}</td>
                      <td>{contract.description}</td>
                      <td>A cada {contract.maintenance_period_days} dias</td>
                      <td>{format(new Date(contract.start_date), "dd/MM/yyyy")}</td>
                      <td>
                        <Badge variant={contract.status === 'active' ? 'success' : 'secondary'}>
                          {contract.status === 'active' ? 'Ativo' : contract.status}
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

      {activeTab === 'services' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
            <h2 style={{ margin: 0 }}>Serviços</h2>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
              <SearchInput
                value={searchTerm.services}
                onChange={(value) => setSearchTerm({ ...searchTerm, services: value })}
                placeholder="Buscar serviços..."
              />
            <Button 
              variant="primary" 
              icon={<FiPlus size={18} />}
              onClick={() => {
                fetchContracts();
                fetchServices();
                setShowServiceModal(true);
              }}
            >
              Novo Serviço
            </Button>
          </div>
          </div>
          {services.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><FiGrid size={64} /></div>
              <h3>Nenhum serviço encontrado</h3>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Cliente</th>
                    <th>Prestador</th>
                    <th>Data</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {services
                    .filter((service) => {
                      if (!searchTerm.services) return true;
                      const search = searchTerm.services.toLowerCase();
                      return (
                        service.client_name?.toLowerCase().includes(search) ||
                        service.provider_name?.toLowerCase().includes(search)
                      );
                    })
                    .map((service) => (
                    <tr key={service.id}>
                      <td style={{ fontWeight: 500 }}>{service.client_name}</td>
                      <td>{service.provider_name}</td>
                      <td>{format(new Date(service.scheduled_date), "dd/MM/yyyy")}</td>
                      <td>
                        <Badge variant={service.status === 'completed' ? 'success' : 'info'}>
                          {service.status === 'completed' ? 'Concluído' : service.status}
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

      {activeTab === 'history' && (
        <div className="card">
          <h2>Histórico de Serviços por Cliente</h2>
          <div style={{ marginBottom: '24px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div className="form-group" style={{ flex: '1', minWidth: '200px', marginBottom: 0 }}>
              <label>Cliente</label>
              <select
                value={selectedClientId}
                onChange={(e) => setSelectedClientId(e.target.value)}
                style={{ width: '100%' }}
              >
                <option value="">Selecione um cliente</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>{client.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ minWidth: '120px', marginBottom: 0 }}>
              <label>Mês</label>
              <select
                value={historyMonth}
                onChange={(e) => setHistoryMonth(e.target.value)}
                style={{ width: '100%' }}
              >
                <option value="">Todos</option>
                {Array.from({ length: 12 }, (_, i) => {
                  const month = String(i + 1).padStart(2, '0');
                  const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
                  return (
                    <option key={month} value={month}>{monthNames[i]}</option>
                  );
                })}
              </select>
            </div>
            <div className="form-group" style={{ minWidth: '120px', marginBottom: 0 }}>
              <label>Ano</label>
              <select
                value={historyYear}
                onChange={(e) => setHistoryYear(e.target.value)}
                style={{ width: '100%' }}
              >
                <option value="">Todos</option>
                {Array.from({ length: 5 }, (_, i) => {
                  const year = new Date().getFullYear() - i;
                  return <option key={year} value={year}>{year}</option>;
                })}
              </select>
            </div>
          </div>
          
          {!selectedClientId ? (
            <div className="empty-state">
              <div className="empty-state-icon"><FiUsers size={64} /></div>
              <h3>Selecione um cliente</h3>
              <p>Escolha um cliente para visualizar o histórico de serviços prestados.</p>
            </div>
          ) : clientHistory.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><FiGrid size={64} /></div>
              <h3>Nenhum serviço concluído encontrado</h3>
              <p>Não há serviços concluídos para este cliente no período selecionado.</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Data Agendada</th>
                    <th>Data Conclusão</th>
                    <th>Contrato</th>
                    <th>Prestador</th>
                    <th>Observações</th>
                    <th>Fotos</th>
                  </tr>
                </thead>
                <tbody>
                  {clientHistory.map((service) => (
                    <tr key={service.id}>
                      <td>{format(new Date(service.scheduled_date), "dd/MM/yyyy")}</td>
                      <td>
                        {service.completed_date 
                          ? format(new Date(service.completed_date), "dd/MM/yyyy")
                          : '-'
                        }
                      </td>
                      <td style={{ fontWeight: 500 }}>{service.contract_description}</td>
                      <td>{service.provider_name}</td>
                      <td>
                        {service.observations ? (
                          <span style={{ fontSize: '13px' }}>{service.observations}</span>
                        ) : (
                          <span style={{ color: 'var(--color-text-secondary)', fontSize: '13px' }}>-</span>
                        )}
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
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'materials' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
            <h2 style={{ margin: 0 }}>Solicitações de Materiais</h2>
            <SearchInput
              value={searchTerm.materials}
              onChange={(value) => setSearchTerm({ ...searchTerm, materials: value })}
              placeholder="Buscar materiais..."
            />
          </div>
          {materials.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><FiPackage size={64} /></div>
              <h3>Nenhuma solicitação de material</h3>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Descrição</th>
                    <th>Quantidade</th>
                    <th>Solicitado por</th>
                    <th>Status</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {materials
                    .filter((material) => {
                      if (!searchTerm.materials) return true;
                      const search = searchTerm.materials.toLowerCase();
                      return (
                        material.description?.toLowerCase().includes(search) ||
                        material.requested_by_name?.toLowerCase().includes(search)
                      );
                    })
                    .map((material) => (
                    <tr key={material.id}>
                      <td style={{ fontWeight: 500 }}>{material.description}</td>
                      <td>{material.quantity ? `${material.quantity} ${material.unit || ''}` : '-'}</td>
                      <td>{material.requested_by_name}</td>
                      <td>
                        <Badge variant={
                          material.status === 'approved' ? 'success' : 
                          material.status === 'rejected' ? 'danger' : 
                          'warning'
                        }>
                          {material.status === 'approved' ? 'Aprovado' : material.status === 'rejected' ? 'Rejeitado' : 'Solicitado'}
                        </Badge>
                      </td>
                      <td>
                        {material.status === 'requested' && (
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <Button
                              variant="primary"
                              onClick={() => handleMaterialStatus(material.id, 'approved')}
                              icon={<FiCheck size={14} />}
                              style={{ padding: '6px 12px', fontSize: '12px' }}
                            >
                              Aprovar
                            </Button>
                            <Button
                              variant="danger"
                              onClick={() => handleMaterialStatus(material.id, 'rejected')}
                              icon={<FiX size={14} />}
                              style={{ padding: '6px 12px', fontSize: '12px' }}
                            >
                              Rejeitar
                            </Button>
                          </div>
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

      {/* Contract Modal */}
      {showContractModal && (
        <div className="modal" onClick={() => setShowContractModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Novo Contrato</h2>
              <button className="close-btn" onClick={() => setShowContractModal(false)}>×</button>
            </div>
            <form onSubmit={handleCreateContract}>
              <div className="form-group">
                <label>Cliente</label>
                <select
                  value={contractForm.client_id}
                  onChange={(e) => setContractForm({ ...contractForm, client_id: e.target.value })}
                  required
                >
                  <option value="">Selecione um cliente</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>{client.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Descrição</label>
                <textarea
                  value={contractForm.description}
                  onChange={(e) => setContractForm({ ...contractForm, description: e.target.value })}
                  required
                  placeholder="Descreva o contrato de manutenção..."
                />
              </div>
              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  Período de Manutenção (dias)
                  <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                    (Ex: 30 = manutenção mensal)
                  </span>
                </label>
                <input
                  type="number"
                  value={contractForm.maintenance_period_days}
                  onChange={(e) => setContractForm({ ...contractForm, maintenance_period_days: e.target.value })}
                  required
                  min="1"
                  placeholder="Ex: 30"
                />
              </div>
              <div className="form-group">
                <label>Data Início</label>
                <input
                  type="date"
                  value={contractForm.start_date}
                  onChange={(e) => setContractForm({ ...contractForm, start_date: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Data Término (opcional)</label>
                <input
                  type="date"
                  value={contractForm.end_date}
                  onChange={(e) => setContractForm({ ...contractForm, end_date: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setShowContractModal(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit" variant="primary" icon={<FiSave size={18} />}>
                  Criar Contrato
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Service Modal */}
      {showServiceModal && (
        <div className="modal" onClick={() => setShowServiceModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Novo Serviço</h2>
              <button className="close-btn" onClick={() => setShowServiceModal(false)}>×</button>
            </div>
            <form onSubmit={handleCreateService}>
              <div className="form-group">
                <label>Contrato</label>
                <select
                  value={serviceForm.contract_id}
                  onChange={(e) => setServiceForm({ ...serviceForm, contract_id: e.target.value })}
                  required
                >
                  <option value="">Selecione um contrato</option>
                  {contracts.filter(c => c.status === 'active').map((contract) => (
                    <option key={contract.id} value={contract.id}>
                      {contract.client_name} - {contract.description}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Prestador</label>
                <select
                  value={serviceForm.provider_id}
                  onChange={(e) => setServiceForm({ ...serviceForm, provider_id: e.target.value })}
                  required
                >
                  <option value="">Selecione um prestador</option>
                  {providers.map((provider) => (
                    <option key={provider.id} value={provider.id}>{provider.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Data Agendada</label>
                <input
                  type="date"
                  value={serviceForm.scheduled_date}
                  onChange={(e) => setServiceForm({ ...serviceForm, scheduled_date: e.target.value })}
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setShowServiceModal(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit" variant="primary" icon={<FiSave size={18} />}>
                  Criar Serviço
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={!!showConfirmMaterial}
        title={showConfirmMaterial?.status === 'approved' ? 'Aprovar Material' : 'Rejeitar Material'}
        message={
          showConfirmMaterial?.status === 'approved'
            ? 'Deseja aprovar esta solicitação de material?'
            : 'Deseja rejeitar esta solicitação de material?'
        }
        confirmText={showConfirmMaterial?.status === 'approved' ? 'Aprovar' : 'Rejeitar'}
        cancelText="Cancelar"
        onConfirm={confirmMaterialStatus}
        onCancel={() => setShowConfirmMaterial(null)}
        variant={showConfirmMaterial?.status === 'approved' ? 'info' : 'danger'}
      />
    </Layout>
  );
};

export default ManagerDashboard;
