import type { ButtonHTMLAttributes, PropsWithChildren } from 'react';
import { cn } from '../lib/cn';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  isLoading?: boolean;
}

const variantClassMap: Record<ButtonVariant, string> = {
  primary: 'bg-slate-900 hover:bg-slate-800 text-white',
  secondary: 'bg-slate-900 hover:bg-slate-800 text-white',
  ghost: 'bg-transparent hover:bg-slate-100 text-slate-700',
  danger: 'bg-rose-600 hover:bg-rose-700 text-white',
};

export const Button = ({
  variant = 'primary',
  isLoading = false,
  className,
  disabled,
  children,
  ...props
}: PropsWithChildren<ButtonProps>) => (
  <button
    className={cn(
      'inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-medium transition',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300',
      'disabled:cursor-not-allowed disabled:opacity-70',
      variantClassMap[variant],
      className,
    )}
    disabled={disabled || isLoading}
    {...props}
  >
    {isLoading ? 'Please wait...' : children}
  </button>
);
