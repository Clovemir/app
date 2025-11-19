import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { format } from 'date-fns';
import { FiGrid, FiEdit, FiPackage, FiSave, FiCamera, FiCheck } from 'react-icons/fi';
import Layout from '../components/Layout';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Loading } from '../components/Loading';
import { useToast } from '../components/Toast';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { MaterialRequestModal } from '../components/MaterialRequestModal';
import { SearchInput } from '../components/SearchInput';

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
  client_name: string;
  client_address?: string;
  materials?: any[];
}

const ProviderDashboard = () => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const [services, setServices] = useState<Service[]>([]);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showMaterialModal, setShowMaterialModal] = useState(false);
  const [materialServiceId, setMaterialServiceId] = useState<string>('');
  const [showConfirmComplete, setShowConfirmComplete] = useState(false);
  const [serviceToComplete, setServiceToComplete] = useState<Service | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    status: '',
    observations: '',
    before_photo: null as File | null,
    after_photo: null as File | null
  });

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await api.get('/services');
      setServices(response.data);
    } catch (error) {
      console.error('Erro ao carregar serviços:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleServiceClick = (service: Service) => {
    setSelectedService(service);
    setFormData({
      status: service.status,
      observations: service.observations || '',
      before_photo: null,
      after_photo: null
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService) return;

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('status', formData.status);
      if (formData.observations) {
        formDataToSend.append('observations', formData.observations);
      }
      if (formData.before_photo) {
        formDataToSend.append('before_photo', formData.before_photo);
      }
      if (formData.after_photo) {
        formDataToSend.append('after_photo', formData.after_photo);
      }

      await api.put(`/services/${selectedService.id}`, formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setShowModal(false);
      fetchServices();
      showToast('Serviço atualizado com sucesso!', 'success');
    } catch (error: any) {
      showToast(error.response?.data?.error || 'Erro ao atualizar serviço', 'error');
    }
  };

  const handleRequestMaterial = (serviceId: string) => {
    setMaterialServiceId(serviceId);
    setShowMaterialModal(true);
  };

  const handleMaterialSubmit = async (data: { description: string; quantity: string; unit: string }) => {
    try {
      await api.post('/materials', {
        service_id: materialServiceId,
        description: data.description,
        quantity: data.quantity || null,
        unit: data.unit || null
      });
      showToast('Solicitação de material enviada com sucesso!', 'success');
      fetchServices();
    } catch (error: any) {
      showToast(error.response?.data?.error || 'Erro ao solicitar material', 'error');
    }
  };

  const handleCompleteService = (service: Service) => {
    setServiceToComplete(service);
    setShowConfirmComplete(true);
  };

  const confirmCompleteService = async () => {
    if (!serviceToComplete) return;

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('status', 'completed');
      
      await api.put(`/services/${serviceToComplete.id}`, formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      fetchServices();
      showToast('Serviço marcado como concluído com sucesso!', 'success');
      setShowConfirmComplete(false);
      setServiceToComplete(null);
    } catch (error: any) {
      showToast(error.response?.data?.error || 'Erro ao concluir serviço', 'error');
    }
  };

  const getStatusBadge = (status: string): 'success' | 'warning' | 'info' | 'danger' | 'secondary' => {
    const badges: { [key: string]: 'success' | 'warning' | 'info' | 'danger' | 'secondary' } = {
      scheduled: 'info',
      in_progress: 'warning',
      completed: 'success',
      cancelled: 'danger'
    };
    return badges[status] || 'secondary';
  };

  const getStatusText = (status: string) => {
    const texts: { [key: string]: string } = {
      scheduled: 'Agendado',
      in_progress: 'Em Andamento',
      completed: 'Concluído',
      cancelled: 'Cancelado'
    };
    return texts[status] || status;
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
          <FiGrid size={32} />
          Meus Serviços
        </h1>
        <p>Gerencie os serviços atribuídos a você</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total de Serviços</h3>
          <div className="value">{services.length}</div>
        </div>
        <div className="stat-card">
          <h3>Agendados</h3>
          <div className="value">{services.filter(s => s.status === 'scheduled').length}</div>
        </div>
        <div className="stat-card">
          <h3>Em Andamento</h3>
          <div className="value">{services.filter(s => s.status === 'in_progress').length}</div>
        </div>
        <div className="stat-card">
          <h3>Concluídos</h3>
          <div className="value">{services.filter(s => s.status === 'completed').length}</div>
        </div>
      </div>

      {/* Info Cards */}
      {services.filter(s => s.status === 'scheduled').length > 0 && (
        <div className="info-card" style={{ marginBottom: '24px' }}>
          <span style={{ fontSize: '24px' }}>📅</span>
          <div>
            <strong style={{ color: 'var(--color-info)' }}>
              Você tem {services.filter(s => s.status === 'scheduled').length} serviço(s) agendado(s)
            </strong>
            <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: 'var(--color-text-secondary)' }}>
              Clique em "Concluir" quando finalizar o trabalho ou "Atualizar" para adicionar informações
            </p>
          </div>
        </div>
      )}
      
      {services.filter(s => s.status === 'in_progress').length > 0 && (
        <div className="info-card warning" style={{ marginBottom: '24px' }}>
          <span style={{ fontSize: '24px' }}>⚙️</span>
          <div>
            <strong style={{ color: 'var(--color-warning)' }}>
              {services.filter(s => s.status === 'in_progress').length} serviço(s) em andamento
            </strong>
            <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: 'var(--color-text-secondary)' }}>
              Não esqueça de adicionar fotos e observações antes de concluir
            </p>
          </div>
        </div>
      )}

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
          <h2 style={{ margin: 0 }}>Serviços Atribuídos</h2>
          <SearchInput
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Buscar por cliente, contrato..."
          />
        </div>
        {services.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><FiGrid size={64} /></div>
            <h3>Nenhum serviço atribuído</h3>
            <p>Os serviços aparecerão aqui quando forem atribuídos a você.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Endereço</th>
                  <th>Contrato</th>
                  <th>Data Agendada</th>
                  <th>Data Conclusão</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {services
                  .filter((service) => {
                    if (!searchTerm) return true;
                    const search = searchTerm.toLowerCase();
                    return (
                      service.client_name?.toLowerCase().includes(search) ||
                      service.contract_description?.toLowerCase().includes(search) ||
                      service.client_address?.toLowerCase().includes(search)
                    );
                  })
                  .map((service) => (
                  <tr key={service.id}>
                    <td style={{ fontWeight: 500 }}>{service.client_name}</td>
                    <td>
                      <span style={{ fontSize: '13px', color: '#8B7355' }}>
                        {service.client_address || '-'}
                      </span>
                    </td>
                    <td>{service.contract_description}</td>
                    <td>{format(new Date(service.scheduled_date), "dd/MM/yyyy")}</td>
                    <td>
                      {service.completed_date 
                        ? format(new Date(service.completed_date), "dd/MM/yyyy")
                        : <span style={{ color: 'var(--color-text-secondary)', fontSize: '13px' }}>-</span>
                      }
                    </td>
                    <td>
                      <Badge variant={getStatusBadge(service.status)}>
                        {getStatusText(service.status)}
                      </Badge>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        {service.status !== 'completed' && (
                          <Button
                            variant="primary"
                            onClick={() => handleCompleteService(service)}
                            icon={<FiCheck size={14} />}
                            style={{ padding: '8px 16px', fontSize: '13px' }}
                          >
                            Concluir
                          </Button>
                        )}
                        <Button
                          variant={service.status === 'completed' ? 'primary' : 'secondary'}
                          onClick={() => handleServiceClick(service)}
                          icon={<FiEdit size={14} />}
                          style={{ padding: '8px 16px', fontSize: '13px' }}
                        >
                          {service.status === 'completed' ? 'Ver Detalhes' : 'Atualizar'}
                        </Button>
                        {service.status !== 'completed' && (
                          <Button
                            variant="secondary"
                            onClick={() => handleRequestMaterial(service.id)}
                            icon={<FiPackage size={14} />}
                            style={{ padding: '8px 16px', fontSize: '13px' }}
                          >
                            Material
                          </Button>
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

      {showModal && selectedService && (
        <div className="modal" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Atualizar Serviço</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  required
                  style={{
                    fontWeight: formData.status === 'completed' ? 600 : 400,
                    color: formData.status === 'completed' ? 'var(--color-success)' : 'var(--color-text-primary)'
                  }}
                >
                  <option value="scheduled">Agendado</option>
                  <option value="in_progress">Em Andamento</option>
                  <option value="completed">✅ Concluído</option>
                  <option value="cancelled">Cancelado</option>
                </select>
                {formData.status === 'completed' && (
                  <div style={{ 
                    marginTop: '8px', 
                    padding: '12px', 
                    background: 'var(--color-success-bg)', 
                    borderRadius: '6px',
                    fontSize: '13px',
                    color: 'var(--color-success)',
                    border: '1px solid var(--color-success)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <span>ℹ️</span>
                    <span>Ao salvar, a data de conclusão será registrada automaticamente.</span>
                  </div>
                )}
                {formData.status === 'in_progress' && (
                  <div style={{ 
                    marginTop: '8px', 
                    padding: '12px', 
                    background: 'var(--color-warning-bg)', 
                    borderRadius: '6px',
                    fontSize: '13px',
                    color: 'var(--color-warning)',
                    border: '1px solid var(--color-warning)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <span>💡</span>
                    <span>Lembre-se de adicionar fotos e observações antes de concluir.</span>
                  </div>
                )}
              </div>
              <div className="form-group">
                <label>Observações</label>
                <textarea
                  value={formData.observations}
                  onChange={(e) => setFormData({ ...formData, observations: e.target.value })}
                  placeholder="Descreva o trabalho realizado, condições encontradas, etc."
                  rows={5}
                />
                <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                  {formData.observations.length} caracteres
                </div>
              </div>
              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FiCamera size={16} />
                  Foto Antes
                  <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)', fontWeight: 'normal' }}>
                    (Opcional)
                  </span>
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFormData({ ...formData, before_photo: e.target.files?.[0] || null })}
                />
                {selectedService.before_photo && (
                  <img
                    src={`http://localhost:3001${selectedService.before_photo}`}
                    alt="Antes"
                    className="image-preview"
                  />
                )}
              </div>
              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FiCamera size={16} />
                  Foto Depois
                  <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)', fontWeight: 'normal' }}>
                    (Recomendado ao concluir)
                  </span>
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFormData({ ...formData, after_photo: e.target.files?.[0] || null })}
                />
                {selectedService.after_photo && (
                  <img
                    src={`http://localhost:3001${selectedService.after_photo}`}
                    alt="Depois"
                    className="image-preview"
                  />
                )}
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit" variant="primary" icon={<FiSave size={18} />}>
                  Salvar
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={showConfirmComplete}
        title="Confirmar Conclusão"
        message="Deseja marcar este serviço como concluído? A data de conclusão será registrada automaticamente."
        confirmText="Sim, Concluir"
        cancelText="Cancelar"
        onConfirm={confirmCompleteService}
        onCancel={() => {
          setShowConfirmComplete(false);
          setServiceToComplete(null);
        }}
        variant="warning"
      />

      <MaterialRequestModal
        isOpen={showMaterialModal}
        serviceId={materialServiceId}
        onClose={() => {
          setShowMaterialModal(false);
          setMaterialServiceId('');
        }}
        onSubmit={handleMaterialSubmit}
      />
    </Layout>
  );
};

export default ProviderDashboard;
