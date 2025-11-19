import React, { useState } from 'react';
import { FiPackage } from 'react-icons/fi';
import { Button } from './Button';

interface MaterialRequestModalProps {
  isOpen: boolean;
  serviceId: string;
  onClose: () => void;
  onSubmit: (data: { description: string; quantity: string; unit: string }) => void;
}

export const MaterialRequestModal: React.FC<MaterialRequestModalProps> = ({
  isOpen,
  serviceId,
  onClose,
  onSubmit
}) => {
  const [formData, setFormData] = useState({
    description: '',
    quantity: '',
    unit: ''
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!formData.description.trim()) {
      newErrors.description = 'Descrição é obrigatória';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSubmit(formData);
    setFormData({ description: '', quantity: '', unit: '' });
    setErrors({});
    onClose();
  };

  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <FiPackage size={24} />
            <h2 style={{ margin: 0 }}>Solicitar Material</h2>
          </div>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Descrição do Material *</label>
            <textarea
              value={formData.description}
              onChange={(e) => {
                setFormData({ ...formData, description: e.target.value });
                if (errors.description) setErrors({ ...errors, description: '' });
              }}
              placeholder="Descreva o material necessário..."
              required
              rows={4}
            />
            {errors.description && (
              <span style={{ color: 'var(--color-danger)', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                {errors.description}
              </span>
            )}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label>Quantidade</label>
              <input
                type="text"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                placeholder="Ex: 10"
              />
            </div>
            <div className="form-group">
              <label>Unidade</label>
              <input
                type="text"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                placeholder="Ex: kg, litros, unidades"
              />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              Solicitar
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

