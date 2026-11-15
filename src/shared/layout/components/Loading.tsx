import { LoaderCircleIcon } from '@acme/design-system';
import type React from 'react';
interface LoadingProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const Loading: React.FC<LoadingProps> = ({ size = 'md', className = '' }) => {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-10 h-10',
    lg: 'w-18 h-18',
  };

  return (
    <div className={`flex items-center justify-center mt-12 opacity-80 ${className}`}>
      <LoaderCircleIcon className={`${sizeClasses[size]} animate-spin text-primary`} />
    </div>
  );
};

export default Loading;
