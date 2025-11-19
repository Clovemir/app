import React from 'react';

interface Tab {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

interface TabListProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

export const TabList: React.FC<TabListProps> = ({ tabs, activeTab, onTabChange }) => {
  return (
    <div style={{
      display: 'flex',
      gap: '12px',
      marginBottom: '24px',
      borderBottom: '2px solid var(--border-color-light)',
      paddingBottom: '0',
      flexWrap: 'wrap'
    }}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className="btn"
          style={{
            background: activeTab === tab.id 
              ? 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-light) 100%)' 
              : 'transparent',
            color: activeTab === tab.id ? '#FFFFFF' : 'var(--color-text-primary)',
            border: 'none',
            borderRadius: '8px 8px 0 0',
            padding: '12px 24px',
            fontWeight: activeTab === tab.id ? 600 : 400,
            borderBottom: activeTab === tab.id ? '3px solid var(--color-primary)' : '3px solid transparent',
            marginBottom: '-2px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          {tab.icon && <span>{tab.icon}</span>}
          <span>{tab.label}</span>
        </button>
      ))}
    </div>
  );
};

