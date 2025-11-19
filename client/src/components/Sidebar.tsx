import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  FiBarChart2, 
  FiGrid, 
  FiLogOut, 
  FiMenu, 
  FiX,
  FiUser
} from 'react-icons/fi';
import Logo from './Logo';

interface SidebarProps {
  user: {
    name: string;
    role: string;
  };
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ user, onLogout }) => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  // Fechar sidebar ao clicar fora em mobile
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setIsOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const clientMenuItems = [
    { path: '/client', label: 'Dashboard', icon: <FiBarChart2 /> },
  ];

  const providerMenuItems = [
    { path: '/provider', label: 'Meus Serviços', icon: <FiGrid /> },
  ];

  const managerMenuItems = [
    { path: '/manager', label: 'Dashboard', icon: <FiBarChart2 /> },
  ];

  const menuItems = user.role === 'client' 
    ? clientMenuItems 
    : user.role === 'provider' 
    ? providerMenuItems 
    : managerMenuItems;

  const basePath = user.role === 'client' ? '/client' : user.role === 'provider' ? '/provider' : '/manager';

  return (
    <>
      {/* Mobile Menu Toggle */}
      <button
        className="mobile-menu-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle menu"
      >
        {isOpen ? <FiX size={24} /> : <FiMenu size={24} />}
      </button>

      {/* Overlay */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 999,
            display: 'block'
          }}
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div 
        className={`sidebar ${isOpen ? 'open' : ''}`}
        style={{
          width: 'var(--sidebar-width)',
          height: '100vh',
          background: 'linear-gradient(180deg, var(--color-accent) 0%, var(--color-secondary) 100%)',
          borderRight: '1px solid var(--border-color)',
          display: 'flex',
          flexDirection: 'column',
          position: 'fixed',
          top: 0,
          boxShadow: '2px 0 8px rgba(0,0,0,0.05)',
          zIndex: 'var(--z-sidebar)',
          transition: 'left var(--transition-normal)'
        }}
      >
        {/* Logo */}
        <div style={{
          padding: '30px 20px',
          borderBottom: '1px solid var(--border-color)',
          background: 'var(--color-bg-white)'
        }}>
          <Logo size="medium" />
        </div>

        {/* User Info */}
        <div style={{
          padding: 'var(--spacing-xl)',
          borderBottom: '1px solid var(--border-color)',
          background: 'var(--color-bg-white)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--spacing-md)'
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-light) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              fontWeight: 600,
              fontSize: '16px'
            }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: '14px',
                fontWeight: 600,
                color: 'var(--color-text-primary)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}>
                {user.name}
              </div>
              <div style={{
                fontSize: '12px',
                color: 'var(--color-text-secondary)',
                textTransform: 'capitalize',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}>
                <FiUser size={12} />
                {user.role === 'client' ? 'Cliente' : user.role === 'provider' ? 'Prestador' : 'Gerente'}
              </div>
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <nav style={{
          flex: 1,
          padding: 'var(--spacing-xl) 0',
          overflowY: 'auto'
        }}>
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path || 
              (item.path !== basePath && location.pathname.startsWith(item.path));
            
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--spacing-md)',
                  padding: '14px 24px',
                  margin: '4px 12px',
                  borderRadius: 'var(--border-radius-md)',
                  textDecoration: 'none',
                  color: isActive ? '#FFFFFF' : 'var(--color-text-primary)',
                  background: isActive 
                    ? 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-light) 100%)' 
                    : 'transparent',
                  fontWeight: isActive ? 600 : 400,
                  fontSize: '15px',
                  transition: 'all var(--transition-fast)',
                  boxShadow: isActive ? 'var(--shadow-primary)' : 'none'
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'var(--color-accent)';
                    e.currentTarget.style.color = 'var(--color-primary)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = 'var(--color-text-primary)';
                  }
                }}
              >
                <span style={{ fontSize: '18px', display: 'flex', alignItems: 'center' }}>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div style={{
          padding: 'var(--spacing-xl)',
          borderTop: '1px solid var(--border-color)',
          background: 'var(--color-bg-white)'
        }}>
          <button
            onClick={onLogout}
            style={{
              width: '100%',
              padding: 'var(--spacing-md)',
              borderRadius: 'var(--border-radius-md)',
              border: '1px solid var(--border-color)',
              background: 'var(--color-bg-white)',
              color: 'var(--color-text-secondary)',
              fontWeight: 500,
              fontSize: '14px',
              cursor: 'pointer',
              transition: 'all var(--transition-fast)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 'var(--spacing-sm)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--color-accent)';
              e.currentTarget.style.borderColor = 'var(--color-primary)';
              e.currentTarget.style.color = 'var(--color-primary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'var(--color-bg-white)';
              e.currentTarget.style.borderColor = 'var(--border-color)';
              e.currentTarget.style.color = 'var(--color-text-secondary)';
            }}
          >
            <FiLogOut size={18} />
            <span>Sair</span>
          </button>
        </div>
      </div>

    </>
  );
};

export default Sidebar;

