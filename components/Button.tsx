import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  className = '',
  isLoading,
  disabled,
  ...props
}) => (
  <button
    type="button"
    className={`btn ${variant === 'primary' ? 'btn-primary' : ''} ${className}`}
    disabled={disabled || isLoading}
    {...props}
  >
    {children}
  </button>
);
