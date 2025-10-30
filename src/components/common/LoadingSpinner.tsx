import React from 'react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  className = '',
}) => {
  const sizeStyles = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div className={`relative ${sizeStyles[size]} ${className}`}>
      {/* Outer ring */}
      <div className="absolute inset-0 rounded-full border-4 border-purple-200 opacity-25"></div>
      
      {/* Spinning gradient ring */}
      <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-purple-600 border-r-pink-500 animate-spin"></div>
      
      {/* Inner glow */}
      <div className="absolute inset-2 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 blur-sm"></div>
    </div>
  );
};
