import * as React from 'react';
import { cn } from '../utils/cn';

export interface WheelColumnProps {
  /** Ordered list of selectable string items */
  items: readonly string[];
  /** Currently selected value (must match an item in `items`) */
  value: string;
  /** Called when selection settles on a new item */
  onChange: (value: string) => void;
  /** Accessible label for the listbox */
  ariaLabel: string;
  /** Height of each item row in px (default: 36) */
  itemHeight?: number;
  /** Total height of the scrollable column in px (default: 144) */
  containerHeight?: number;
  /** Disable scrolling, clicking, and keyboard navigation */
  disabled?: boolean;
  /** Additional classes for the scrollable column container */
  className?: string;
  /** Additional classes applied to every option row */
  itemClassName?: string;
  /** Additional classes applied to the currently selected option */
  activeItemClassName?: string;
  /** Additional classes applied to non-selected options */
  inactiveItemClassName?: string;
}

function scrollColumnTo(
  container: HTMLDivElement,
  top: number,
  behavior: ScrollBehavior
) {
  if (typeof container.scrollTo === 'function') {
    container.scrollTo({ top, behavior });
  } else {
    container.scrollTop = top;
  }
}

/**
 * Native vertical scrollable column with CSS scroll-snap alignment,
 * keyboard accessibility, and hidden scrollbars modeled after iOS UIPickerView.
 */
export function WheelColumn({
  items,
  value,
  onChange,
  ariaLabel,
  itemHeight = 36,
  containerHeight = 144,
  disabled = false,
  className,
  itemClassName,
  activeItemClassName,
  inactiveItemClassName,
}: WheelColumnProps) {
  const listboxId = React.useId();
  const containerRef = React.useRef<HTMLDivElement>(null);
  const isProgrammaticScrollRef = React.useRef(false);
  const isMountedRef = React.useRef(false);
  const scrollTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const programmaticTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const spacerHeight = Math.max(0, (containerHeight - itemHeight) / 2);

  const selectedIndex = React.useMemo(() => {
    const idx = items.indexOf(value);
    return idx >= 0 ? idx : 0;
  }, [items, value]);

  // Clear pending timers on unmount
  React.useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
      if (programmaticTimerRef.current) clearTimeout(programmaticTimerRef.current);
    };
  }, []);

  // Synchronize container scroll offset with controlled `value`
  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const targetTop = selectedIndex * itemHeight;
    const currentTop = container.scrollTop;

    if (Math.abs(currentTop - targetTop) > 2) {
      isProgrammaticScrollRef.current = true;
      scrollColumnTo(
        container,
        targetTop,
        isMountedRef.current ? 'smooth' : 'auto'
      );

      if (programmaticTimerRef.current) {
        clearTimeout(programmaticTimerRef.current);
      }
      programmaticTimerRef.current = setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 250);
    }

    if (!isMountedRef.current) {
      isMountedRef.current = true;
    }
  }, [selectedIndex, itemHeight]);

  // Debounced scroll listener to snap and commit centered item
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (isProgrammaticScrollRef.current || disabled) return;

    const container = e.currentTarget;
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    scrollTimeoutRef.current = setTimeout(() => {
      const finalIndex = Math.max(
        0,
        Math.min(items.length - 1, Math.round(container.scrollTop / itemHeight))
      );

      isProgrammaticScrollRef.current = true;
      scrollColumnTo(container, finalIndex * itemHeight, 'smooth');

      if (programmaticTimerRef.current) {
        clearTimeout(programmaticTimerRef.current);
      }
      programmaticTimerRef.current = setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 250);

      const nextValue = items[finalIndex];
      if (nextValue !== undefined && nextValue !== value) {
        onChange(nextValue);
      }
    }, 100);
  };

  // Click or keyboard selection smoothly centers the chosen item
  const selectIndex = (index: number) => {
    if (disabled || items.length === 0) return;
    const clampedIndex = Math.max(0, Math.min(items.length - 1, index));

    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    const container = containerRef.current;
    if (container) {
      isProgrammaticScrollRef.current = true;
      scrollColumnTo(container, clampedIndex * itemHeight, 'smooth');

      if (programmaticTimerRef.current) {
        clearTimeout(programmaticTimerRef.current);
      }
      programmaticTimerRef.current = setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 350);
    }

    const nextValue = items[clampedIndex];
    if (nextValue !== undefined && nextValue !== value) {
      onChange(nextValue);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    switch (e.key) {
      case 'ArrowUp':
        e.preventDefault();
        selectIndex(selectedIndex - 1);
        break;
      case 'ArrowDown':
        e.preventDefault();
        selectIndex(selectedIndex + 1);
        break;
      case 'PageUp':
        e.preventDefault();
        selectIndex(selectedIndex - 5);
        break;
      case 'PageDown':
        e.preventDefault();
        selectIndex(selectedIndex + 5);
        break;
      case 'Home':
        e.preventDefault();
        selectIndex(0);
        break;
      case 'End':
        e.preventDefault();
        selectIndex(items.length - 1);
        break;
    }
  };

  const activeDescendantId =
    items.length > 0 ? `${listboxId}-option-${selectedIndex}` : undefined;

  return (
    <div
      ref={containerRef}
      id={listboxId}
      role="listbox"
      aria-label={ariaLabel}
      aria-activedescendant={activeDescendantId}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : 0}
      onKeyDown={handleKeyDown}
      onScroll={handleScroll}
      style={{
        height: `${containerHeight}px`,
        scrollbarWidth: 'none',
        msOverflowStyle: 'none',
      }}
      className={cn(
        'rwd-wheel-column w-full flex-1 overflow-y-auto snap-y snap-mandatory relative z-10 outline-none',
        'scroll-smooth focus-visible:ring-2 focus-visible:ring-slate-400/40 dark:focus-visible:ring-teal-400/40 rounded-lg',
        disabled && 'pointer-events-none opacity-50',
        className
      )}
    >
      {/* Top spacer so index 0 centers in the selection band */}
      <div
        style={{ height: `${spacerHeight}px` }}
        className="w-full shrink-0 pointer-events-none"
        aria-hidden="true"
      />

      {items.map((item, index) => {
        const isSelected = index === selectedIndex;
        return (
          <div
            key={`${item}-${index}`}
            id={`${listboxId}-option-${index}`}
            role="option"
            aria-selected={isSelected}
            onClick={() => selectIndex(index)}
            style={{ height: `${itemHeight}px` }}
            className={cn(
              'w-full flex items-center justify-center snap-center text-sm z-10 relative cursor-pointer select-none transition-all duration-150',
              isSelected
                ? cn(
                    'text-slate-900 dark:text-slate-100 font-semibold scale-105',
                    activeItemClassName
                  )
                : cn(
                    'text-slate-400 dark:text-slate-400 font-medium scale-95 opacity-60 hover:opacity-100 hover:text-teal-700 dark:hover:text-teal-300',
                    inactiveItemClassName
                  ),
              itemClassName
            )}
          >
            {item}
          </div>
        );
      })}

      {/* Bottom spacer so last index centers in the selection band */}
      <div
        style={{ height: `${spacerHeight}px` }}
        className="w-full shrink-0 pointer-events-none"
        aria-hidden="true"
      />
    </div>
  );
}
