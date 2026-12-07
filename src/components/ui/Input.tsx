import { forwardRef, type InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({ label, error, className = '', id, ...rest }, ref) => {
  const inputId = id || rest.name;
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-xs font-medium uppercase tracking-wider text-ink/70">
          {label}
        </label>
      )}
      //My name is haider
      <input
        ref={ref}
        id={inputId}
        className={`rounded-sm border px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-ink ${
          error ? 'border-red-500' : 'border-ink/15'
        } ${className}`}
        {...rest}
      />
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
});
Input.displayName = 'Input';
