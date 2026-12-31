import React, { useState } from 'react';
import { LucideIcon, AlertCircle } from 'lucide-react';

export type InputState = 'default' | 'hover' | 'focused' | 'disabled' | 'error';

export interface InputFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  helperText?: string;
  errorMessage?: string;
  hasError?: boolean;
  inputState?: InputState; // For forced design system showcase states
  leftIcon?: LucideIcon | React.ComponentType<{ className?: string }>;
  rightIcon?: LucideIcon | React.ComponentType<{ className?: string }>;
  required?: boolean;
  containerClassName?: string;
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  helperText,
  errorMessage,
  hasError = false,
  inputState,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  required = false,
  disabled = false,
  className = '',
  containerClassName = '',
  id,
  placeholder = 'Enter your email...',
  value,
  onChange,
  ...props
}) => {
  const [internalFocused, setInternalFocused] = useState(false);
  const [internalHovered, setInternalHovered] = useState(false);

  const inputId = id || (label ? `input-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined);
  const isErrorState = hasError || !!errorMessage || inputState === 'error';
  const isDisabledState = disabled || inputState === 'disabled';
  const isFocusedState = inputState === 'focused' || internalFocused;
  const isHoveredState = inputState === 'hover' || internalHovered;

  // Exact border and styling logic matching specs:
  // Default: Border: 1px solid #D1D5DB, Background: #FFFFFF, Helper Text: #6B7280 (Gray)
  // Hover: Border: 1px solid #9CA3AF, Background: #F9FAFB, Helper Text: #6B7280 (Gray)
  // Focused: Border: 2px solid #2563EB, Background: #FFFFFF, Helper Text: #6B7280 (Gray)
  // Disabled: Border: 1px solid #E5E7EB, Background: #F3F4F6, Helper Text: #9CA3AF (Disabled)
  // Error: Border: 1px solid #DC2626, Background: #FEF2F2, Helper Text: #DC2626 (Red Alert)
  const getContainerBoxStyles = () => {
    if (isDisabledState) {
      return 'bg-[#F3F4F6] dark:bg-slate-800/90 border border-[#E5E7EB] dark:border-slate-700 text-[#9CA3AF] cursor-not-allowed';
    }

    if (isErrorState) {
      return 'bg-[#FEF2F2] dark:bg-red-950/30 border border-[#DC2626] text-slate-900 dark:text-white';
    }

    if (isFocusedState) {
      return 'bg-[#FFFFFF] dark:bg-[#0F172A] border-2 border-[#2563EB] ring-2 ring-blue-500/20 text-slate-900 dark:text-white';
    }

    if (isHoveredState) {
      return 'bg-[#F9FAFB] dark:bg-slate-800/60 border border-[#9CA3AF] dark:border-slate-500 text-slate-900 dark:text-white';
    }

    return 'bg-[#FFFFFF] dark:bg-[#0F172A] border border-[#D1D5DB] dark:border-slate-700 text-slate-900 dark:text-white';
  };

  return (
    // Label, Input Box, and Helper Text vertically stacked with Gap: 6px
    <div className={`flex flex-col gap-[6px] font-sans ${containerClassName}`}>
      {/* 2.1 Label: Font: 12px / Medium / #374151 */}
      {label && (
        <label
          htmlFor={inputId}
          className={`text-[12px] font-medium leading-none select-none flex items-center gap-1 ${
            isErrorState
              ? 'text-[#DC2626]'
              : isDisabledState
              ? 'text-[#9CA3AF] dark:text-slate-500'
              : 'text-[#374151] dark:text-slate-300'
          }`}
        >
          <span>{label}</span>
          {required && <span className="text-[#DC2626] font-bold">*</span>}
        </label>
      )}

      {/* Input Box Frame (Auto Layout): 
          Left Icon (20px fixed width), Placeholder/Text (14px / Fill container), 
          Padding: Top/Bottom 12px, Left/Right 16px, Corner Radius: 6px, Stroke: 1px */}
      <div
        onMouseEnter={() => !isDisabledState && setInternalHovered(true)}
        onMouseLeave={() => setInternalHovered(false)}
        className={`flex items-center gap-3 px-[16px] py-[12px] rounded-[6px] border transition-all duration-150 ${getContainerBoxStyles()}`}
      >
        {/* Left Icon (Fixed 20px) */}
        {LeftIcon && (
          <LeftIcon
            className={`w-[20px] h-[20px] shrink-0 transition-colors ${
              isErrorState
                ? 'text-[#DC2626]'
                : isFocusedState
                ? 'text-[#2563EB]'
                : isDisabledState
                ? 'text-[#9CA3AF] dark:text-slate-600'
                : 'text-[#9CA3AF] dark:text-slate-400'
            }`}
          />
        )}

        {/* Input Text Element (Font 14px / Fill container) */}
        <input
          id={inputId}
          disabled={isDisabledState}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onFocus={() => setInternalFocused(true)}
          onBlur={() => setInternalFocused(false)}
          className={`w-full flex-1 bg-transparent text-[14px] placeholder-[#9CA3AF] dark:placeholder-slate-500 outline-none disabled:cursor-not-allowed ${className}`}
          {...props}
        />

        {/* Right Icon or Error indicator (Fixed 20px) */}
        {isErrorState ? (
          <AlertCircle className="w-[20px] h-[20px] text-[#DC2626] shrink-0" />
        ) : (
          RightIcon && (
            <RightIcon className="w-[20px] h-[20px] text-[#9CA3AF] dark:text-slate-400 shrink-0" />
          )
        )}
      </div>

      {/* Helper / Error Text: Font 12px / #6B7280 (or #DC2626 on error) */}
      {(errorMessage || helperText) && (
        <p
          className={`text-[12px] leading-tight ${
            isErrorState
              ? 'text-[#DC2626] font-medium flex items-center gap-1'
              : isDisabledState
              ? 'text-[#9CA3AF] dark:text-slate-600'
              : 'text-[#6B7280] dark:text-slate-400'
          }`}
        >
          {errorMessage || helperText}
        </p>
      )}
    </div>
  );
};
