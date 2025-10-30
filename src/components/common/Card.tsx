import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'small' | 'medium' | 'large';
  hover?: boolean;
  glow?: boolean;
  gradient?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  padding = 'medium',
  hover = false,
  glow = false,
  gradient = false,
}) => {
  const paddingStyles = {
    none: '',
    small: 'p-4',
    medium: 'p-6',
    large: 'p-8',
  };

  const baseStyles = `rounded-3xl transition-all duration-300 ${paddingStyles[padding]} relative overflow-hidden`;
  
  const backgroundStyles = gradient
    ? 'glass-strong shadow-xl'
    : 'bg-white/80 backdrop-blur-xl border border-gray-200/50 shadow-lg';

  const hoverStyles = hover
    ? 'hover:shadow-2xl hover:scale-[1.02] hover:border-purple-200/50 cursor-pointer hover:-translate-y-1'
    : '';

  const glowStyles = glow ? 'shadow-[0_0_30px_rgba(147,51,234,0.2)]' : '';

  return (
    <div className={`${baseStyles} ${backgroundStyles} ${hoverStyles} ${glowStyles} ${className}`}>
      {/* Subtle gradient overlay */}
      {gradient && (
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-blue-500/5 pointer-events-none" />
      )}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};
