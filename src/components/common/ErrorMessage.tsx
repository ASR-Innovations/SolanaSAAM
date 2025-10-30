import React from 'react';
import { AlertCircle, AlertTriangle, Info, CheckCircle } from 'lucide-react';

interface ErrorMessageProps {
  message: string;
  variant?: 'error' | 'warning' | 'info' | 'success';
  className?: string;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  message,
  variant = 'error',
  className = '',
}) => {
  const variants = {
    error: {
      bg: 'bg-red-50 border-red-200',
      text: 'text-red-800',
      icon: AlertCircle,
      iconColor: 'text-red-500',
      gradient: 'from-red-500/10 to-red-600/5',
    },
    warning: {
      bg: 'bg-amber-50 border-amber-200',
      text: 'text-amber-800',
      icon: AlertTriangle,
      iconColor: 'text-amber-500',
      gradient: 'from-amber-500/10 to-amber-600/5',
    },
    info: {
      bg: 'bg-blue-50 border-blue-200',
      text: 'text-blue-800',
      icon: Info,
      iconColor: 'text-blue-500',
      gradient: 'from-blue-500/10 to-blue-600/5',
    },
    success: {
      bg: 'bg-green-50 border-green-200',
      text: 'text-green-800',
      icon: CheckCircle,
      iconColor: 'text-green-500',
      gradient: 'from-green-500/10 to-green-600/5',
    },
  };

  const config = variants[variant];
  const Icon = config.icon;

  return (
    <div
      className={`${config.bg} border rounded-2xl p-4 flex items-start gap-3 ${className} relative overflow-hidden backdrop-blur-xl`}
      role="alert"
    >
      {/* Gradient overlay */}
      <div className={`absolute inset-0 bg-gradient-to-br ${config.gradient} pointer-events-none`} />
      
      <div className="relative z-10 flex items-start gap-3 w-full">
        <div className={`${config.iconColor} flex-shrink-0 mt-0.5`}>
          <Icon size={20} />
        </div>
        <p className={`${config.text} text-sm font-medium flex-1`}>{message}</p>
      </div>
    </div>
  );
};
