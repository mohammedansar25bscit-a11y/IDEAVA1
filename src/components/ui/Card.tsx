import type { ReactNode } from 'react';
import { cn } from '@/utils';

interface CardProps {
  title: string;
  description?: string;
  className?: string;
  children?: ReactNode;
}

export function Card({ title, description, className, children }: CardProps) {
  return (
    <article className={cn('card', className)}>
      <h2 className="card-title">{title}</h2>
      {description ? <p className="card-description">{description}</p> : null}
      {children}
    </article>
  );
}
