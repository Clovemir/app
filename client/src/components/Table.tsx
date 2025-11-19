import React from 'react';

interface Column {
  key: string;
  label: string;
  render?: (value: any, row: any) => React.ReactNode;
}

interface TableProps {
  columns: Column[];
  data: any[];
  emptyMessage?: string;
  emptyIcon?: React.ReactNode;
  className?: string;
}

export const Table: React.FC<TableProps> = ({ 
  columns, 
  data, 
  emptyMessage = 'Nenhum item encontrado',
  emptyIcon,
  className = ''
}) => {
  if (data.length === 0) {
    return (
      <div className="empty-state">
        {emptyIcon && <div className="empty-state-icon">{emptyIcon}</div>}
        <h3>{emptyMessage}</h3>
      </div>
    );
  }

  return (
    <>
      {/* Desktop Table */}
      <div style={{ overflowX: 'auto' }} className="table-desktop">
        <table className={`table ${className}`}>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key}>{column.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, index) => (
              <tr key={row.id || index}>
                {columns.map((column) => (
                  <td key={column.key}>
                    {column.render 
                      ? column.render(row[column.key], row)
                      : row[column.key]
                    }
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="table-mobile" style={{ display: 'none' }}>
        {data.map((row, index) => (
          <div key={row.id || index} className="card" style={{ marginBottom: '16px' }}>
            {columns.map((column) => (
              <div key={column.key} style={{ marginBottom: '12px' }}>
                <div style={{ 
                  fontSize: '12px', 
                  color: 'var(--color-text-secondary)',
                  marginBottom: '4px',
                  fontWeight: 500
                }}>
                  {column.label}
                </div>
                <div style={{ fontSize: '14px', color: 'var(--color-text-primary)' }}>
                  {column.render 
                    ? column.render(row[column.key], row)
                    : row[column.key]
                  }
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      <style>{`
        @media (max-width: 768px) {
          .table-desktop {
            display: none;
          }
          .table-mobile {
            display: block !important;
          }
        }
      `}</style>
    </>
  );
};

