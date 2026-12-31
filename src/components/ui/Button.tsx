import React from 'react';
import { LucideIcon, Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
export type ButtonState = 'default' | 'hover' | 'pressed' | 'disabled';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  buttonState?: ButtonState; // Force visual state for design system showcase
  size?: ButtonSize;
  leftIcon?: LucideIcon | React.ComponentType<{ className?: string }>;
  rightIcon?: LucideIcon | React.ComponentType<{ className?: string }>;
  isLoading?: boolean;
  fullWidth?: boolean;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  buttonState,
  size = 'md',
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  isLoading = false,
  fullWidth = false,
  disabled,
  className = '',
  children,
  ...props
}) => {
  const isDisabled = disabled || buttonState === 'disabled' || isLoading;

  // Base typography & layout specifications:
  // Font: Inter / 14px / Medium (for md)
  // Corner Radius: 8px (rounded-lg)
  // Padding: Top/Bottom 10px (py-2.5), Left/Right 20px (px-5)
  const sizeStyles: Record<ButtonSize, string> = {
    sm: 'text-xs font-medium py-1.5 px-3 rounded-md gap-1.5',
    md: 'text-sm font-medium py-[10px] px-[20px] rounded-[8px] gap-2', // Exact 14px, 10px y, 20px x, 8px r
    lg: 'text-base font-semibold py-3 px-6 rounded-lg gap-2.5',
  };

  // Primary Blue Variant States:
  // Default: #2563EB (Blue), Text: #FFFFFF
  // Hover: #1D4ED8 (Dark Blue), Text: #FFFFFF
  // Pressed / Active: #1E40AF (Deep Blue), Text: #FFFFFF
  // Disabled: #E5E7EB (Light Gray), Text: #9CA3AF
  const getPrimaryStyles = () => {
    if (buttonState === 'hover') return 'bg-[#1D4ED8] text-white shadow-md cursor-pointer';
    if (buttonState === 'pressed') return 'bg-[#1E40AF] text-white shadow-inner scale-[0.98]';
    if (isDisabled) return 'bg-[#E5E7EB] dark:bg-slate-800 text-[#9CA3AF] dark:text-slate-500 cursor-not-allowed border-0 shadow-none';
    return 'bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#1E40AF] text-white shadow-sm hover:shadow-md transition-all duration-150 active:scale-[0.98]';
  };

  const getVariantStyles = () => {
    if (variant === 'primary') return getPrimaryStyles();

    if (variant === 'secondary') {
      if (buttonState === 'hover') return 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100';
      if (buttonState === 'pressed') return 'bg-slate-300 dark:bg-slate-600 text-slate-900 dark:text-white';
      if (isDisabled) return 'bg-slate-100 dark:bg-slate-800/40 text-slate-400 dark:text-slate-600 cursor-not-allowed';
      return 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 active:bg-slate-300 dark:active:bg-slate-600 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700';
    }

    if (variant === 'outline') {
      if (buttonState === 'hover') return 'border-[#2563EB] bg-blue-50/50 dark:bg-blue-950/30 text-[#2563EB]';
      if (buttonState === 'pressed') return 'border-[#1E40AF] bg-blue-100/50 text-[#1E40AF]';
      if (isDisabled) return 'border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed';
      return 'border border-slate-300 dark:border-slate-700 hover:border-[#2563EB] dark:hover:border-blue-400 hover:bg-blue-50/40 dark:hover:bg-blue-950/20 active:bg-blue-100/50 text-slate-700 dark:text-slate-200 hover:text-[#2563EB] dark:hover:text-blue-400';
    }

    if (variant === 'ghost') {
      if (buttonState === 'hover') return 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white';
      if (buttonState === 'pressed') return 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white';
      if (isDisabled) return 'text-slate-400 dark:text-slate-600 cursor-not-allowed';
      return 'hover:bg-slate-100 dark:hover:bg-slate-800 active:bg-slate-200 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white';
    }

    if (variant === 'danger') {
      if (buttonState === 'hover') return 'bg-red-700 text-white';
      if (buttonState === 'pressed') return 'bg-red-800 text-white shadow-inner';
      if (isDisabled) return 'bg-red-200 text-red-400 cursor-not-allowed';
      return 'bg-red-600 hover:bg-red-700 active:bg-red-800 text-white shadow-sm';
    }

    if (variant === 'success') {
      if (buttonState === 'hover') return 'bg-emerald-600 text-white';
      if (buttonState === 'pressed') return 'bg-emerald-700 text-white shadow-inner';
      if (isDisabled) return 'bg-emerald-200 text-emerald-400 cursor-not-allowed';
      return 'bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-white shadow-sm';
    }

    return getPrimaryStyles();
  };

  return (
    <button
      disabled={isDisabled}
      className={`inline-flex items-center justify-center select-none font-sans font-medium transition-all duration-150 ${sizeStyles[size]} ${getVariantStyles()} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin text-current" />
      ) : (
        LeftIcon && <LeftIcon className="w-4 h-4 shrink-0" />
      )}
      <span>{children}</span>
      {!isLoading && RightIcon && <RightIcon className="w-4 h-4 shrink-0" />}
    </button>
  );
};
