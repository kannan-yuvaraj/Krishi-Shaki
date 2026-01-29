import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Button
type BaseButtonProps = {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'warning';
  size?: 'sm' | 'md' | 'lg';
  children?: React.ReactNode;
  className?: string;
};

type ButtonAsButton = BaseButtonProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseButtonProps> & {
    as?: 'button';
  };

type ButtonAsAnchor = BaseButtonProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseButtonProps> & {
    as: 'a';
  };

type ButtonProps = ButtonAsButton | ButtonAsAnchor;

export const Button: React.FC<ButtonProps> = (props) => {
  const variants = {
    primary: 'bg-primary text-white hover:bg-green-900 shadow-md',
    secondary: 'bg-fresh text-white hover:bg-green-600 shadow-sm',
    outline: 'border-2 border-primary text-primary hover:bg-soft',
    danger: 'bg-red-600 text-white hover:bg-red-700',
    ghost: 'bg-transparent text-dark hover:bg-gray-100',
    warning: 'bg-yellow-500 text-white hover:bg-yellow-600 shadow-sm',
  };
  
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  const commonClasses = 'rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed';

  if (props.as === 'a') {
    // Discriminated union narrows props to ButtonAsAnchor here
    const { variant = 'primary', size = 'md', className, children, as, ...rest } = props;
    return (
      <a className={cn(commonClasses, variants[variant], sizes[size], className)} {...rest}>
        {children}
      </a>
    );
  } else {
    // Here, props is ButtonAsButton
    const { variant = 'primary', size = 'md', className, children, as, ...rest } = props;
    return (
      <button 
        className={cn(commonClasses, variants[variant], sizes[size], className)}
        {...rest}
      >
        {children}
      </button>
    );
  }
};


// Card
// FIX: Add an optional 'id' prop to support DOM element identification, which is needed for scrolling to specific cards.
export const Card: React.FC<{ children: React.ReactNode; className?: string; onClick?: () => void; id?: string; }> = ({ children, className, onClick, id }) => (
  <div id={id} onClick={onClick} className={cn('bg-white rounded-2xl shadow-soft p-5 border border-gray-100 hover:border-green-100 transition-colors', className)}>
    {children}
  </div>
);

// Badge
export const Badge: React.FC<{ children: React.ReactNode; variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral'; className?: string }> = ({ children, variant = 'neutral', className }) => {
  const styles = {
    success: 'bg-green-100 text-green-800 border-green-200',
    warning: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    danger: 'bg-red-100 text-red-800 border-red-200',
    info: 'bg-blue-100 text-blue-800 border-blue-200',
    neutral: 'bg-gray-100 text-gray-800 border-gray-200',
  };
  return (
    <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-semibold border', styles[variant], className)}>
      {children}
    </span>
  );
};

// Modal
export const Modal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="p-5 border-b flex justify-between items-center bg-soft">
          <h3 className="text-xl font-bold text-primary">{title}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-2xl">&times;</button>
        </div>
        <div className="p-6 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

// Input
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({ label, error, className, ...props }) => (
  <div className="flex flex-col gap-1.5 w-full">
    {label && <label className="text-sm font-medium text-gray-700">{label}</label>}
    <input 
      className={cn('px-4 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all', error ? 'border-red-500' : '', className)}
      {...props}
    />
    {error && <span className="text-xs text-red-500">{error}</span>}
  </div>
);