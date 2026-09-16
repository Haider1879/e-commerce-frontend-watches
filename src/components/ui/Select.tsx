import { forwardRef, type SelectHTMLAttributes } from 'react';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, className = '', id, children, ...rest }, ref) => {
    const selectId = id || rest.name;
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={selectId} className="text-xs font-medium uppercase tracking-wider text-ink/70">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          className={`rounded-sm border bg-white px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-ink ${
            error ? 'border-red-500' : 'border-ink/15'
          } ${className}`}
          {...rest}
        >
          {children}
        </select>
        {error && <span className="text-xs text-red-600">{error}</span>}
      </div>
    );
  }
);
Select.displayName = 'Select';
