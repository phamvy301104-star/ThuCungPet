import { forwardRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/format';

interface FieldWrapProps {
  label?: string;
  error?: string;
  required?: boolean;
  hint?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function FieldWrap({ label, error, required, hint, className, children }: FieldWrapProps) {
  return (
    <label className={cn('block text-sm', className)}>
      {label && (
        <span className="mb-1.5 block font-medium text-brand-100">
          {label} {required && <span className="text-rose-400">*</span>}
        </span>
      )}
      {children}
      {hint && <span className="mt-1 block text-xs text-brand-100/70">{hint}</span>}
      {error && <span className="mt-1 block text-xs font-medium text-rose-300">{error}</span>}
    </label>
  );
}

type Shared = { label?: string; error?: string; hint?: ReactNode; wrapClassName?: string };

export const Input = forwardRef<HTMLInputElement, Shared & InputHTMLAttributes<HTMLInputElement>>(function Input({ label, error, hint, wrapClassName, className, ...rest }, ref) {
  return (
    <FieldWrap label={label} error={error} hint={hint} required={rest.required} className={wrapClassName}>
      <input ref={ref} className={cn('field', error && 'border-rose-400', className)} {...rest} />
    </FieldWrap>
  );
});

export const Textarea = forwardRef<HTMLTextAreaElement, Shared & TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ label, error, hint, wrapClassName, className, ...rest }, ref) {
  return (
    <FieldWrap label={label} error={error} hint={hint} required={rest.required} className={wrapClassName}>
      <textarea ref={ref} className={cn('field min-h-28 resize-none', error && 'border-rose-400', className)} {...rest} />
    </FieldWrap>
  );
});

export const Select = forwardRef<HTMLSelectElement, Shared & SelectHTMLAttributes<HTMLSelectElement>>(function Select({ label, error, hint, wrapClassName, className, children, ...rest }, ref) {
  return (
    <FieldWrap label={label} error={error} hint={hint} required={rest.required} className={wrapClassName}>
      <select ref={ref} className={cn('field appearance-none bg-no-repeat pr-9', className)} {...rest}>
        {children}
      </select>
    </FieldWrap>
  );
});
