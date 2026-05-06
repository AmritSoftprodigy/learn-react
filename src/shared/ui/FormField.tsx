import type { PropsWithChildren } from 'react';

interface FormFieldProps {
  label: string;
  error?: string;
}

export const FormField = ({ label, error, children }: PropsWithChildren<FormFieldProps>) => (
  <label className="flex w-full flex-col gap-2">
    <span className="text-sm font-medium text-slate-700">{label}</span>
    {children}
    {error ? <span className="text-xs text-rose-600">{error}</span> : null}
  </label>
);
