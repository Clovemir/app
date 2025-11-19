import React, { useState } from 'react';
import { FiHelpCircle } from 'react-icons/fi';

interface TooltipProps {
  content: string;
  children?: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

export const Tooltip: React.FC<TooltipProps> = ({ 
  content, 
  children,
  position = 'top'
}) => {
  const [isVisible, setIsVisible] = useState(false);

  const getPositionStyles = () => {
    switch (position) {
      case 'bottom':
        return { top: '100%', left: '50%', transform: 'translateX(-50%)', marginTop: '8px' };
      case 'left':
        return { right: '100%', top: '50%', transform: 'translateY(-50%)', marginRight: '8px' };
      case 'right':
        return { left: '100%', top: '50%', transform: 'translateY(-50%)', marginLeft: '8px' };
      default:
        return { bottom: '100%', left: '50%', transform: 'translateX(-50%)', marginBottom: '8px' };
    }
  };

  return (
    <div
      style={{ position: 'relative', display: 'inline-block' }}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children || <FiHelpCircle size={16} style={{ color: 'var(--color-text-secondary)', cursor: 'help' }} />}
      {isVisible && (
        <div
          style={{
            position: 'absolute',
            ...getPositionStyles(),
            background: 'var(--color-text-primary)',
            color: 'var(--color-bg-white)',
            padding: '8px 12px',
            borderRadius: 'var(--border-radius-md)',
            fontSize: '12px',
            whiteSpace: 'nowrap',
            zIndex: 10000,
            boxShadow: 'var(--shadow-lg)',
            pointerEvents: 'none'
          }}
        >
          {content}
          <div
            style={{
              position: 'absolute',
              ...(position === 'top' ? { bottom: '-4px', left: '50%', transform: 'translateX(-50%)' } :
                 position === 'bottom' ? { top: '-4px', left: '50%', transform: 'translateX(-50%)' } :
                 position === 'left' ? { right: '-4px', top: '50%', transform: 'translateY(-50%)' } :
                 { left: '-4px', top: '50%', transform: 'translateY(-50%)' }),
              width: 0,
              height: 0,
              borderLeft: position === 'right' ? '4px solid var(--color-text-primary)' : '4px solid transparent',
              borderRight: position === 'left' ? '4px solid var(--color-text-primary)' : '4px solid transparent',
              borderTop: position === 'bottom' ? '4px solid var(--color-text-primary)' : '4px solid transparent',
              borderBottom: position === 'top' ? '4px solid var(--color-text-primary)' : '4px solid transparent'
            }}
          />
        </div>
      )}
    </div>
  );
};

