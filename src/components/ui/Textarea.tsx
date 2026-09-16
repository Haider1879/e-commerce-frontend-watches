import { forwardRef, type TextareaHTMLAttributes } from 'react';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, className = '', id, ...rest }, ref) => {
    const areaId = id || rest.name;
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={areaId} className="text-xs font-medium uppercase tracking-wider text-ink/70">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={areaId}
          className={`rounded-sm border px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-ink ${
            error ? 'border-red-500' : 'border-ink/15'
          } ${className}`}
          {...rest}
        />
        {error && <span className="text-xs text-red-600">{error}</span>}
      </div>
    );
  }
);
Textarea.displayName = 'Textarea';
