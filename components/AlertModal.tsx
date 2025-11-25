'use client'

import { useEffect } from 'react';

interface AlertModalProps {
  isOpen: boolean;
  type: 'warning' | 'error' | 'info' | 'success';
  title: string;
  message: string;
  onClose: () => void;
  duration?: number; // Auto-close duration in ms
}

export default function AlertModal({
  isOpen,
  type,
  title,
  message,
  onClose,
  duration = 5000,
}: AlertModalProps) {
  useEffect(() => {
    if (isOpen && duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isOpen, duration, onClose]);

  if (!isOpen) return null;

  const getColors = () => {
    switch (type) {
      case 'warning':
        return {
          bg: 'from-yellow-500/20 via-orange-500/20 to-red-500/20',
          border: 'border-yellow-400/50',
          iconBg: 'bg-yellow-400',
          iconColor: 'text-yellow-900',
          titleColor: 'text-yellow-200',
          messageColor: 'text-yellow-100',
        };
      case 'error':
        return {
          bg: 'from-red-500/20 via-red-600/20 to-red-700/20',
          border: 'border-red-400/50',
          iconBg: 'bg-red-400',
          iconColor: 'text-red-900',
          titleColor: 'text-red-200',
          messageColor: 'text-red-100',
        };
      case 'success':
        return {
          bg: 'from-green-500/20 via-emerald-500/20 to-teal-500/20',
          border: 'border-green-400/50',
          iconBg: 'bg-green-400',
          iconColor: 'text-green-900',
          titleColor: 'text-green-200',
          messageColor: 'text-green-100',
        };
      default:
        return {
          bg: 'from-blue-500/20 via-cyan-500/20 to-blue-600/20',
          border: 'border-blue-400/50',
          iconBg: 'bg-blue-400',
          iconColor: 'text-blue-900',
          titleColor: 'text-blue-200',
          messageColor: 'text-blue-100',
        };
    }
  };

  const colors = getColors();

  const getIcon = () => {
    switch (type) {
      case 'warning':
        return (
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        );
      case 'error':
        return (
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        );
      case 'success':
        return (
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        );
      default:
        return (
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className={`relative w-full max-w-md bg-gradient-to-br ${colors.bg} backdrop-blur-xl rounded-2xl border-2 ${colors.border} shadow-2xl transform transition-all duration-300 pointer-events-auto animate-in fade-in zoom-in slide-in-from-bottom-4`}>
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/5 rounded-full blur-3xl" />
        
        <div className="relative p-6">
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Content */}
          <div className="flex items-start gap-4">
            {/* Icon */}
            <div className={`${colors.iconBg} rounded-full p-3 flex-shrink-0 shadow-lg animate-bounce`}>
              <div className={colors.iconColor}>
                {getIcon()}
              </div>
            </div>

            {/* Text */}
            <div className="flex-1 min-w-0">
              <h3 className={`${colors.titleColor} font-bold text-xl mb-2`}>
                {title}
              </h3>
              <p className={`${colors.messageColor} text-sm leading-relaxed`}>
                {message}
              </p>
            </div>
          </div>

          {/* Progress bar for auto-close */}
          {duration > 0 && (
            <div className="mt-4 h-1 bg-white/10 rounded-full overflow-hidden">
              <div 
                className={`h-full ${colors.iconBg} animate-shrink`}
                style={{ 
                  animationDuration: `${duration}ms`,
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

