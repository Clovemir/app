import React from 'react';

const Logo: React.FC<{ size?: 'small' | 'medium' | 'large' }> = ({ size = 'medium' }) => {
  const sizes = {
    small: { width: 120, fontSize: '18px' },
    medium: { width: 160, fontSize: '24px' },
    large: { width: 200, fontSize: '32px' }
  };

  const { width, fontSize } = sizes[size];

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <svg width={width} height={width * 0.6} viewBox="0 0 200 120" style={{ display: 'block' }}>
        {/* Background circle (optional) */}
        <circle cx="100" cy="60" r="55" fill="#E8E3D8" opacity="0.3" />
        
        {/* Leaf replacing the 'r' */}
        <path
          d="M 85 45 Q 90 35 100 40 Q 110 35 115 45 Q 118 50 115 55 Q 110 65 100 70 Q 90 65 85 55 Q 82 50 85 45 Z"
          fill="#6B8E5A"
          stroke="#5A7A4A"
          strokeWidth="1.5"
        />
        <path
          d="M 100 40 L 100 70"
          stroke="#5A7A4A"
          strokeWidth="1"
          opacity="0.6"
        />
        <path
          d="M 95 50 L 105 50 M 95 55 L 105 55 M 95 60 L 105 60"
          stroke="#7FA66B"
          strokeWidth="1"
          opacity="0.8"
        />
        
        {/* Bird above 'a' */}
        <path
          d="M 145 35 Q 150 30 155 35 Q 150 40 145 35"
          fill="#8B7355"
          stroke="#7A6345"
          strokeWidth="1"
        />
        <path
          d="M 150 35 L 148 38 M 150 35 L 152 38"
          stroke="#7A6345"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.2' }}>
        <span
          style={{
            fontFamily: "'Segoe UI', sans-serif",
            fontSize: fontSize,
            fontWeight: 300,
            color: '#8B7355',
            letterSpacing: '1px'
          }}
        >
          Porã
        </span>
        <span
          style={{
            fontFamily: "'Segoe UI', sans-serif",
            fontSize: `calc(${fontSize} * 0.7)`,
            fontWeight: 300,
            color: '#6B8E5A',
            letterSpacing: '0.5px'
          }}
        >
          Paisagismo
        </span>
      </div>
    </div>
  );
};

export default Logo;





