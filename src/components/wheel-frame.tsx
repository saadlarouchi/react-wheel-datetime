import * as React from 'react';
import { cn } from '../utils/cn';

export interface WheelFrameProps {
  children: React.ReactNode;
  ariaLabel: string;
  containerHeight?: number;
  itemHeight?: number;
  className?: string;
  bandClassName?: string;
  topMaskClassName?: string;
  bottomMaskClassName?: string;
  columnsClassName?: string;
}

/**
 * Shared cylindrical drum frame with a centered selection band
 * and top/bottom lens fade gradients for Light & Dark modes.
 */
export function WheelFrame({
  children,
  ariaLabel,
  containerHeight = 144,
  itemHeight = 36,
  className,
  bandClassName,
  topMaskClassName,
  bottomMaskClassName,
  columnsClassName,
}: WheelFrameProps) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      style={{ height: `${containerHeight}px` }}
      className={cn(
        'relative flex items-center justify-center w-full mx-auto select-none bg-transparent',
        className
      )}
    >
      {/* Centered selection band */}
      <div
        style={{ height: `${itemHeight}px` }}
        className={cn(
          'absolute top-1/2 -translate-y-1/2 left-1 right-1 rounded-lg bg-slate-100/90 dark:bg-slate-800/80 pointer-events-none z-0 border border-slate-900/5 dark:border-slate-600/30 shadow-xs',
          bandClassName
        )}
        aria-hidden="true"
      />

      {/* Top cylindrical fade mask */}
      <div
        className={cn(
          'pointer-events-none absolute inset-x-0 top-0 h-7 bg-gradient-to-b from-white via-white/75 to-transparent dark:from-slate-900 dark:via-slate-900/75 dark:to-transparent z-20 rounded-t-xl',
          topMaskClassName
        )}
        aria-hidden="true"
      />

      {/* Scrollable columns */}
      <div className={cn('flex items-center w-full h-full z-10 px-1 gap-1', columnsClassName)}>
        {children}
      </div>

      {/* Bottom cylindrical fade mask */}
      <div
        className={cn(
          'pointer-events-none absolute inset-x-0 bottom-0 h-7 bg-gradient-to-t from-white via-white/75 to-transparent dark:from-slate-900 dark:via-slate-900/75 dark:to-transparent z-20 rounded-b-xl',
          bottomMaskClassName
        )}
        aria-hidden="true"
      />
    </div>
  );
}
