import React, { useId } from 'react';

interface InputProps {
  label?: string;
  type?: 'text' | 'email' | 'password' | 'textarea' | 'number' | 'url';
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  helperText?: string;
  rows?: number;
  maxLength?: number;
  disabled?: boolean;
  className?: string;
  'aria-describedby'?: string;
}

const Input: React.FC<InputProps> = ({
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  error,
  helperText,
  rows = 4,
  maxLength,
  disabled = false,
  className = '',
  'aria-describedby': ariaDescribedBy,
}) => {
  const id = useId();
  const errorId = `${id}-error`;
  const helperTextId = `${id}-helper`;
  
  const baseClasses = 'w-full px-3 py-2 sm:px-4 sm:py-2.5 border rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50';
  
  const stateClasses = error 
    ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
    : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500 hover:border-gray-400';
    
  const inputClasses = `${baseClasses} ${stateClasses} ${className}`;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    onChange(e.target.value);
  };

  const describedBy = [
    error ? errorId : null,
    helperText ? helperTextId : null,
    ariaDescribedBy,
  ].filter(Boolean).join(' ') || undefined;

  return (
    <div className="mb-4 w-full">
      {label && (
        <label 
          htmlFor={id}
          className="block text-sm font-medium text-gray-700 mb-2"
        >
          {label}
          {required && <span className="text-red-500 ml-1" aria-label="필수">*</span>}
        </label>
      )}
      
      {type === 'textarea' ? (
        <textarea
          id={id}
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          required={required}
          rows={rows}
          maxLength={maxLength}
          disabled={disabled}
          className={`${inputClasses} resize-vertical min-h-[100px]`}
          aria-describedby={describedBy}
          aria-invalid={error ? 'true' : 'false'}
        />
      ) : (
        <input
          id={id}
          type={type}
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          required={required}
          maxLength={maxLength}
          disabled={disabled}
          className={inputClasses}
          aria-describedby={describedBy}
          aria-invalid={error ? 'true' : 'false'}
        />
      )}
      
      {helperText && !error && (
        <p id={helperTextId} className="text-gray-600 text-sm mt-1">
          {helperText}
        </p>
      )}
      
      {error && (
        <p id={errorId} className="text-red-600 text-sm mt-1" role="alert">
          {error}
        </p>
      )}
      
      {maxLength && (
        <div className="text-right text-xs text-gray-500 mt-1">
          {value.length}/{maxLength}
        </div>
      )}
    </div>
  );
};

export default Input;