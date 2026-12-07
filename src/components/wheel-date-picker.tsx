import * as React from 'react';
import { createPortal } from 'react-dom';
import { usePopover } from '../hooks/use-popover';
import { cn } from '../utils/cn';
import {
  DEFAULT_MONTH_NAMES,
  formatDateString,
  formatDisplayDate,
  getDaysInMonth,
  parseDateParts,
} from '../utils/date-time';
import { CalendarIcon, CheckIcon, ChevronDownIcon } from './icons';
import { WheelColumn } from './wheel-column';
import { WheelFrame } from './wheel-frame';

const DATE_ITEM_HEIGHT = 36;
const DATE_CONTAINER_HEIGHT = 144; // 4 items visible, 1 centered

export const MONTH_NAMES = DEFAULT_MONTH_NAMES;

export interface DatePreset {
  label: string;
  /** Number of days relative to today (0 = Today, 1 = Tomorrow, 7 = +1 Wk) */
  daysOffset: number;
}

export interface WheelDatePickerLabels {
  selectDate?: string;
  done?: string;
  month?: string;
  day?: string;
  year?: string;
}

export interface WheelDatePickerClassNames {
  root?: string;
  trigger?: string;
  popover?: string;
  wheelContainer?: string;
  wheel?: string;
  band?: string;
  presetButton?: string;
  doneButton?: string;
}

export interface WheelDatePickerProps {
  /** ISO date string ("YYYY-MM-DD") or Date object */
  value?: string | Date | null;
  /** Default date for uncontrolled usage */
  defaultValue?: string | Date | null;
  /** Callback fired with ISO date string ("YYYY-MM-DD") and Date instance */
  onChange?: (dateString: string, date: Date) => void;
  /** Minimum selectable year (default: current year - 10) */
  minYear?: number;
  /** Maximum selectable year (default: current year + 10) */
  maxYear?: number;
  /** Custom month labels (12 items, defaults to English short names) */
  monthNames?: readonly string[];
  /** Custom accessible column labels */
  labels?: Pick<WheelDatePickerLabels, 'month' | 'day' | 'year'>;
  /** Additional container classes */
  className?: string;
  /** Class overrides for the selection band */
  bandClassName?: string;
  /** Class overrides for fade masks */
  maskClassName?: string;
  /** Disabled state */
  disabled?: boolean;
  /** Accessible label for the wheel group */
  'aria-label'?: string;
}

const DEFAULT_DATE_PRESETS: readonly DatePreset[] = [
  { label: 'Today', daysOffset: 0 },
  { label: 'Tomorrow', daysOffset: 1 },
  { label: '+1 Wk', daysOffset: 7 },
];

/**
 * iOS UIPickerView-style 3-column scroll-snap wheel date picker.
 */
export function WheelDatePicker({
  value: valueProp,
  defaultValue,
  onChange,
  minYear,
  maxYear,
  monthNames = DEFAULT_MONTH_NAMES,
  labels,
  className,
  bandClassName,
  maskClassName,
  disabled = false,
  'aria-label': ariaLabel = 'Date picker',
}: WheelDatePickerProps) {
  const isControlled = valueProp !== undefined;
  const [internalValue, setInternalValue] = React.useState<string | Date | null>(
    defaultValue ?? null
  );
  const effectiveValue = isControlled ? valueProp : internalValue;

  const currentYear = new Date().getFullYear();
  const effectiveMinYear = minYear ?? currentYear - 10;
  const effectiveMaxYear = maxYear ?? currentYear + 10;

  const normalizedMonthNames = React.useMemo(
    () => (monthNames.length === 12 ? monthNames : DEFAULT_MONTH_NAMES),
    [monthNames]
  );

  const { year, month, day } = React.useMemo(
    () => parseDateParts(effectiveValue),
    [effectiveValue]
  );

  const clampedYear = Math.min(effectiveMaxYear, Math.max(effectiveMinYear, year));

  const monthsList = React.useMemo(
    () => [...normalizedMonthNames],
    [normalizedMonthNames]
  );

  const yearsList = React.useMemo(() => {
    const list: string[] = [];
    for (let y = effectiveMinYear; y <= effectiveMaxYear; y++) {
      list.push(String(y));
    }
    return list;
  }, [effectiveMinYear, effectiveMaxYear]);

  const daysInCurrentMonth = React.useMemo(
    () => getDaysInMonth(clampedYear, month),
    [clampedYear, month]
  );

  const daysList = React.useMemo(() => {
    const list: string[] = [];
    for (let d = 1; d <= daysInCurrentMonth; d++) {
      list.push(String(d));
    }
    return list;
  }, [daysInCurrentMonth]);

  const emitChange = (newYear: number, newMonth: number, newDay: number) => {
    const maxDays = getDaysInMonth(newYear, newMonth);
    const clampedDay = Math.min(newDay, maxDays);
    const dateStr = formatDateString(newYear, newMonth, clampedDay);
    const dateObj = new Date(newYear, newMonth - 1, clampedDay);
    if (!isControlled) {
      setInternalValue(dateStr);
    }
    onChange?.(dateStr, dateObj);
  };

  const handleMonthChange = (monthName: string) => {
    const idx = normalizedMonthNames.indexOf(monthName);
    const newMonth = idx >= 0 ? idx + 1 : 1;
    emitChange(clampedYear, newMonth, day);
  };

  const handleDayChange = (dayStr: string) => {
    const newDay = parseInt(dayStr, 10) || 1;
    emitChange(clampedYear, month, newDay);
  };

  const handleYearChange = (yearStr: string) => {
    const newYear = parseInt(yearStr, 10) || currentYear;
    emitChange(newYear, month, day);
  };

  const currentMonthName =
    normalizedMonthNames[month - 1] ?? normalizedMonthNames[0];
  const currentDayStr = String(Math.min(day, daysInCurrentMonth));
  const currentYearStr = String(clampedYear);

  return (
    <WheelFrame
      ariaLabel={ariaLabel}
      containerHeight={DATE_CONTAINER_HEIGHT}
      itemHeight={DATE_ITEM_HEIGHT}
      className={cn('max-w-[270px]', className)}
      bandClassName={bandClassName}
      topMaskClassName={maskClassName}
      bottomMaskClassName={maskClassName}
    >
      <WheelColumn
        items={monthsList}
        value={currentMonthName}
        onChange={handleMonthChange}
        ariaLabel={labels?.month ?? 'Month'}
        disabled={disabled}
        itemHeight={DATE_ITEM_HEIGHT}
        containerHeight={DATE_CONTAINER_HEIGHT}
        className="flex-[1.2]"
      />
      <WheelColumn
        items={daysList}
        value={currentDayStr}
        onChange={handleDayChange}
        ariaLabel={labels?.day ?? 'Day'}
        disabled={disabled}
        itemHeight={DATE_ITEM_HEIGHT}
        containerHeight={DATE_CONTAINER_HEIGHT}
        className="flex-[0.9]"
      />
      <WheelColumn
        items={yearsList}
        value={currentYearStr}
        onChange={handleYearChange}
        ariaLabel={labels?.year ?? 'Year'}
        disabled={disabled}
        itemHeight={DATE_ITEM_HEIGHT}
        containerHeight={DATE_CONTAINER_HEIGHT}
        className="flex-[1.2]"
      />
    </WheelFrame>
  );
}

export interface WheelDatePickerInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value' | 'defaultValue'> {
  /** Controlled ISO date string ("YYYY-MM-DD") or Date object */
  value?: string | Date | null;
  /** Default date for uncontrolled usage */
  defaultValue?: string | Date | null;
  /** Callback fired when date changes */
  onChange?: (dateString: string, date: Date) => void;
  /** Minimum selectable year */
  minYear?: number;
  /** Maximum selectable year */
  maxYear?: number;
  /** Accessible dialog/input label */
  label?: string;
  /** Placeholder text when no date is selected */
  placeholder?: string;
  /** Error message or invalid styling flag */
  error?: string | boolean;
  /** Popover horizontal alignment relative to trigger */
  align?: 'left' | 'right';
  /** Custom month labels (12 items) */
  monthNames?: readonly string[];
  /** Quick date preset buttons, or `false` to hide presets */
  presets?: readonly DatePreset[] | false;
  /** Customizable UI copy */
  labels?: WheelDatePickerLabels;
  /** Slot-level class overrides */
  classNames?: WheelDatePickerClassNames;
  /** Optional custom calendar icon */
  icon?: React.ReactNode;
  'data-testid'?: string;
}

/**
 * Drop-in form input with a portal-mounted iOS-style Wheel Date Picker popover.
 */
export function WheelDatePickerInput({
  value: valueProp,
  defaultValue,
  onChange,
  minYear,
  maxYear,
  label,
  placeholder = 'Select date',
  error,
  align = 'left',
  monthNames = DEFAULT_MONTH_NAMES,
  presets = DEFAULT_DATE_PRESETS,
  labels,
  classNames,
  icon,
  id,
  name,
  'data-testid': testId,
  disabled = false,
  className,
  ...props
}: WheelDatePickerInputProps) {
  const isControlled = valueProp !== undefined;
  const [internalValue, setInternalValue] = React.useState<string | Date | null>(
    defaultValue ?? null
  );
  const currentValue = isControlled ? valueProp : internalValue;

  const {
    isOpen,
    close,
    toggle,
    mounted,
    coords,
    triggerRef,
    popoverRef,
  } = usePopover({
    align,
    popoverWidth: 290,
    popoverHeight: 310,
  });

  const handleValueChange = React.useCallback(
    (dateStr: string, dateObj: Date) => {
      if (!isControlled) {
        setInternalValue(dateStr);
      }
      onChange?.(dateStr, dateObj);
    },
    [isControlled, onChange]
  );

  const { year, month, day } = React.useMemo(
    () => parseDateParts(currentValue),
    [currentValue]
  );

  const displayDate = React.useMemo(() => {
    if (!currentValue) return placeholder;
    return formatDisplayDate(year, month, day, monthNames);
  }, [currentValue, year, month, day, monthNames, placeholder]);

  const applyPreset = (daysOffset: number) => {
    const target = new Date();
    target.setDate(target.getDate() + daysOffset);
    const dateStr = formatDateString(
      target.getFullYear(),
      target.getMonth() + 1,
      target.getDate()
    );
    handleValueChange(dateStr, target);
  };

  return (
    <div className={cn('relative w-full', classNames?.root)}>
      <div
        ref={triggerRef}
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-disabled={disabled || undefined}
        onClick={(e) => {
          e.stopPropagation();
          if (!disabled) toggle();
        }}
        onKeyDown={(e) => {
          if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            toggle();
          }
        }}
        className={cn(
          'flex h-10 w-full items-center justify-between rounded-xl border px-3 py-2 text-sm transition-all outline-none cursor-pointer select-none',
          'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100',
          'hover:border-teal-700/60 dark:hover:border-teal-400/60 focus-within:ring-2 focus-within:ring-teal-700/20 dark:focus-within:ring-teal-400/20',
          error
            ? 'border-red-500/60 bg-red-50/70 dark:bg-red-950/30 focus-within:border-red-500 focus-within:ring-red-500/20'
            : 'border-slate-200 dark:border-slate-800',
          disabled && 'cursor-not-allowed opacity-50',
          classNames?.trigger,
          className
        )}
      >
        <span className="flex items-center gap-2 font-medium min-w-0 flex-1">
          {icon ?? (
            <CalendarIcon className="h-4 w-4 text-slate-400 dark:text-slate-400 shrink-0" />
          )}
          <input
            id={id}
            name={name}
            data-testid={testId}
            disabled={disabled}
            value={displayDate}
            aria-label={label || placeholder}
            onChange={(e) => {
              if (e.target.value) {
                const parts = parseDateParts(e.target.value);
                const dateStr = formatDateString(parts.year, parts.month, parts.day);
                handleValueChange(dateStr, new Date(parts.year, parts.month - 1, parts.day));
              }
            }}
            className={cn(
              'w-full bg-transparent border-0 p-0 text-sm focus:outline-none cursor-pointer whitespace-nowrap truncate',
              currentValue
                ? 'font-semibold text-slate-900 dark:text-slate-100'
                : 'text-slate-400 dark:text-slate-400'
            )}
            {...props}
          />
        </span>
        <ChevronDownIcon
          className={cn(
            'h-3.5 w-3.5 text-slate-400 dark:text-slate-400 transition-transform duration-200 shrink-0 ml-1',
            isOpen && 'rotate-180'
          )}
        />
      </div>

      {isOpen &&
        mounted &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label={label || labels?.selectDate || 'Select date'}
            style={{
              position: 'fixed',
              top: `${coords.top}px`,
              left: `${coords.left}px`,
            }}
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className={cn(
              'rwd-popover-enter z-[9999] w-[290px] p-4 rounded-2xl',
              'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800',
              'shadow-[0_20px_50px_rgba(15,23,42,0.18)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.65)]',
              classNames?.popover
            )}
          >
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-bold tracking-[0.1em] uppercase text-slate-400 dark:text-slate-400">
                {labels?.selectDate ?? 'Select Date'}
              </span>
              <span className="text-[11px] font-semibold text-teal-700 dark:text-teal-300 px-2 py-0.5 rounded-full bg-teal-700/10 dark:bg-teal-400/15">
                {formatDisplayDate(year, month, day, monthNames)}
              </span>
            </div>

            <div
              className={cn(
                'py-2 bg-slate-50/80 dark:bg-slate-950/60 rounded-xl border border-slate-100 dark:border-slate-800 px-1',
                classNames?.wheelContainer
              )}
            >
              <WheelDatePicker
                value={currentValue}
                onChange={handleValueChange}
                minYear={minYear}
                maxYear={maxYear}
                monthNames={monthNames}
                labels={labels}
                className={classNames?.wheel}
                bandClassName={classNames?.band}
                maskClassName="from-slate-50 via-slate-50/75 to-transparent dark:from-slate-950 dark:via-slate-950/75 dark:to-transparent"
              />
            </div>

            <div className="flex items-center justify-between pt-3 mt-1">
              <div className="flex items-center gap-1.5">
                {presets !== false &&
                  presets.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => applyPreset(preset.daysOffset)}
                      className={cn(
                        'px-2 py-1 text-[11px] font-medium rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors',
                        classNames?.presetButton
                      )}
                    >
                      {preset.label}
                    </button>
                  ))}
              </div>
              <button
                type="button"
                onClick={close}
                className={cn(
                  'text-teal-700 hover:text-teal-800 dark:text-teal-300 dark:hover:text-teal-200 font-semibold text-sm cursor-pointer transition-colors px-2 py-1 flex items-center gap-1 ml-auto',
                  classNames?.doneButton
                )}
              >
                <CheckIcon className="h-3.5 w-3.5" />
                <span>{labels?.done ?? 'Done'}</span>
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

export const WheelDatePickerPopover = WheelDatePickerInput;
