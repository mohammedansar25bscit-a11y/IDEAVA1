import { useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { cn } from '@/utils';

type CardAccent = 'indigo' | 'cyan' | 'violet' | 'emerald' | 'rose' | 'amber';

interface CardProps {
  title: string;
  description?: string;
  iconLabel?: string;
  tag?: string;
  accent?: CardAccent;
  className?: string;
  children?: ReactNode;
}

const ACCENT_CLASS: Record<CardAccent, string> = {
  indigo: '',
  cyan: 'card-icon-chip--cyan',
  violet: 'card-icon-chip--violet',
  emerald: 'card-icon-chip--emerald',
  rose: 'card-icon-chip--rose',
  amber: 'card-icon-chip--amber',
};

interface TiltState {
  rx: number;
  ry: number;
  gx: number;
  gy: number;
}

const DEFAULT_TILT: TiltState = { rx: 0, ry: 0, gx: 50, gy: 50 };

export function Card({
  title,
  description,
  iconLabel,
  tag,
  accent = 'indigo',
  className,
  children,
}: CardProps) {
  const [tilt, setTilt] = useState<TiltState>(DEFAULT_TILT);

  function handleMouseMove(event: MouseEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    setTilt({
      rx: (0.5 - py) * 10,
      ry: (px - 0.5) * 12,
      gx: px * 100,
      gy: py * 100,
    });
  }

  function handleMouseLeave() {
    setTilt(DEFAULT_TILT);
  }

  return (
    <article
      className={cn('card-3d', className)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        {
          '--rx': `${tilt.rx.toFixed(2)}deg`,
          '--ry': `${tilt.ry.toFixed(2)}deg`,
          '--gx': `${tilt.gx.toFixed(1)}%`,
          '--gy': `${tilt.gy.toFixed(1)}%`,
        } as CSSProperties
      }
    >
      <div className="card-content">
        {(iconLabel || tag) ? (
          <div className="card-top">
            {iconLabel ? (
              <span className={cn('card-icon-chip', ACCENT_CLASS[accent])} aria-hidden="true">
                {iconLabel}
              </span>
            ) : (
              <span />
            )}
            {tag ? <span className="card-tag">{tag}</span> : null}
          </div>
        ) : null}

        <h2 className="card-title">{title}</h2>
        {description ? <p className="card-description">{description}</p> : null}
        {children}
      </div>
    </article>
  );
}
