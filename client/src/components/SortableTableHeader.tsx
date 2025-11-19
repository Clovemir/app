import React from 'react';
import { FiChevronUp, FiChevronDown } from 'react-icons/fi';

interface SortableTableHeaderProps {
  children: React.ReactNode;
  sortKey: string;
  currentSort: { key: string; direction: 'asc' | 'desc' } | null;
  onSort: (key: string) => void;
}

export const SortableTableHeader: React.FC<SortableTableHeaderProps> = ({
  children,
  sortKey,
  currentSort,
  onSort
}) => {
  const isActive = currentSort?.key === sortKey;
  const direction = isActive ? currentSort.direction : null;

  return (
    <th
      style={{
        cursor: 'pointer',
        userSelect: 'none',
        position: 'relative',
        paddingRight: '32px'
      }}
      onClick={() => onSort(sortKey)}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>{children}</span>
        <div style={{ display: 'flex', flexDirection: 'column', position: 'absolute', right: '8px' }}>
          <FiChevronUp
            size={12}
            style={{
              color: direction === 'asc' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              opacity: direction === 'asc' ? 1 : 0.3
            }}
          />
          <FiChevronDown
            size={12}
            style={{
              color: direction === 'desc' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              opacity: direction === 'desc' ? 1 : 0.3,
              marginTop: '-4px'
            }}
          />
        </div>
      </div>
    </th>
  );
};

