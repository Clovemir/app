import React from 'react';

interface SkeletonProps {
  variant?: 'text' | 'title' | 'card';
  width?: string;
  height?: string;
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ 
  variant = 'text', 
  width,
  height,
  className = ''
}) => {
  const getSkeletonClass = () => {
    switch (variant) {
      case 'title':
        return 'skeleton skeleton-title';
      case 'card':
        return 'skeleton skeleton-card';
      default:
        return 'skeleton skeleton-text';
    }
  };

  const style: React.CSSProperties = {};
  if (width) style.width = width;
  if (height) style.height = height;

  return (
    <div 
      className={`${getSkeletonClass()} ${className}`}
      style={style}
    />
  );
};

export const SkeletonCard: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  return (
    <div className="skeleton-card">
      {children || (
        <>
          <Skeleton variant="title" />
          <Skeleton />
          <Skeleton />
          <Skeleton width="80%" />
        </>
      )}
    </div>
  );
};

