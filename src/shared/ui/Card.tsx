import type { PropsWithChildren } from 'react';
import { cn } from '../lib/cn';

interface CardProps {
  className?: string;
  title?: string;
  description?: string;
}

export const Card = ({ className, title, description, children }: PropsWithChildren<CardProps>) => (
  <section className={cn('rounded-xl border border-slate-200 bg-white p-5 shadow-sm', className)}>
    {title ? <h2 className="text-base font-semibold text-slate-900">{title}</h2> : null}
    {description ? <p className="mt-1 text-sm text-slate-600">{description}</p> : null}
    <div className={cn(title || description ? 'mt-4' : '')}>{children}</div>
  </section>
);
