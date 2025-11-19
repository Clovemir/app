import React from 'react';
import { FiAlertTriangle } from 'react-icons/fi';
import { Button } from './Button';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: 'danger' | 'warning' | 'info';
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  onConfirm,
  onCancel,
  variant = 'warning'
}) => {
  if (!isOpen) return null;

  const getVariantStyles = () => {
    switch (variant) {
      case 'danger':
        return {
          iconColor: 'var(--color-danger)',
          confirmVariant: 'danger' as const
        };
      case 'warning':
        return {
          iconColor: 'var(--color-warning)',
          confirmVariant: 'primary' as const
        };
      default:
        return {
          iconColor: 'var(--color-info)',
          confirmVariant: 'primary' as const
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <div className="modal" onClick={onCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <FiAlertTriangle size={24} style={{ color: styles.iconColor }} />
            <h2 style={{ margin: 0 }}>{title}</h2>
          </div>
        </div>
        <div style={{ padding: '20px 0' }}>
          <p style={{ margin: 0, color: 'var(--color-text-primary)', lineHeight: '1.6' }}>
            {message}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
          <Button variant="secondary" onClick={onCancel}>
            {cancelText}
          </Button>
          <Button variant={styles.confirmVariant} onClick={onConfirm}>
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
};

