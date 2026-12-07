import * as React from 'react';
import { createPortal } from 'react-dom';
import { usePopover } from '../hooks/use-popover';
import { cn } from '../utils/cn';
import {
  formatDisplayTime,
  parseTimeParts,
  to12HourParts,
  to24HourString,
} from '../utils/date-time';
import { CheckIcon, ChevronDownIcon, ClockIcon } from './icons';
import { WheelColumn } from './wheel-column';
import { WheelFrame } from './wheel-frame';

const TIME_ITEM_HEIGHT = 36;
const TIME_CONTAINER_HEIGHT = 108; // 3 visible rows

export interface TimePreset {
  label: string;
  /** Minute offset from current local time (0 = Now, 30 = +30m, 60 = +1h) */
  offsetMinutes: number;
}

export interface WheelTimePickerLabels {
  selectTime?: string;
  done?: string;
  hours?: string;
  minutes?: string;
  period?: string;
}

export interface WheelTimePickerClassNames {
  root?: string;
  trigger?: string;
  popover?: string;
  wheelContainer?: string;
  wheel?: string;
  band?: string;
  presetButton?: string;
  doneButton?: string;
}

export interface WheelTimePickerProps {
  /** Time string in 24-hour "HH:mm" format (e.g., "14:30") */
  value?: string;
  /** Default time for uncontrolled usage (default: "09:00") */
  defaultValue?: string;
  /** Callback fired when time changes, always emitting 24-hour "HH:mm" */
  onChange?: (time: string) => void;
  /** Display 12-hour AM/PM columns while still emitting 24h "HH:mm" */
  use12Hours?: boolean;
  /** Minute step interval between 1 and 30 (default: 1) */
  minuteStep?: number;
  /** Custom accessible column labels */
  labels?: Pick<WheelTimePickerLabels, 'hours' | 'minutes' | 'period'>;
  /** Additional container classes */
  className?: string;
  /** Class overrides for the selection band */
  bandClassName?: string;
  /** Class overrides for top/bottom fade masks */
  maskClassName?: string;
  /** Disabled state */
  disabled?: boolean;
  /** Accessible label for the wheel group */
  'aria-label'?: string;
}

const DEFAULT_TIME_PRESETS: readonly TimePreset[] = [
  { label: 'Now', offsetMinutes: 0 },
  { label: '+30m', offsetMinutes: 30 },
  { label: '+1h', offsetMinutes: 60 },
];

/**
 * iOS UIPickerView-style scroll-snap wheel time picker supporting 24h and 12h modes.
 */
export function WheelTimePicker({
  value: valueProp,
  defaultValue = '09:00',
  onChange,
  use12Hours = false,
  minuteStep = 1,
  labels,
  className,
  bandClassName,
  maskClassName,
  disabled = false,
  'aria-label': ariaLabel = 'Time picker',
}: WheelTimePickerProps) {
  const isControlled = valueProp !== undefined;
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const currentValue = isControlled ? valueProp : internalValue;

  const { hour24, minute } = React.useMemo(
    () => parseTimeParts(currentValue),
    [currentValue]
  );

  const hours24List = React.useMemo(
    () => Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')),
    []
  );

  const hours12List = React.useMemo(
    () => Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')),
    []
  );

  const minutesList = React.useMemo(() => {
    const step = Math.max(1, Math.min(30, minuteStep));
    const count = Math.floor(60 / step);
    const list = Array.from({ length: count }, (_, i) =>
      String(i * step).padStart(2, '0')
    );
    if (!list.includes(minute)) {
      list.push(minute);
      list.sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
    }
    return list;
  }, [minuteStep, minute]);

  const { hour12, period } = React.useMemo(
    () => to12HourParts(hour24),
    [hour24]
  );

  const emitTime = (nextTime: string) => {
    if (!isControlled) {
      setInternalValue(nextTime);
    }
    onChange?.(nextTime);
  };

  const handleHour24Change = (newHour: string) => {
    emitTime(`${newHour}:${minute}`);
  };

  const handleMinuteChange = (newMinute: string) => {
    if (use12Hours) {
      emitTime(`${to24HourString(hour12, period)}:${newMinute}`);
    } else {
      emitTime(`${hour24}:${newMinute}`);
    }
  };

  const handleHour12Change = (newHour12: string) => {
    emitTime(`${to24HourString(newHour12, period)}:${minute}`);
  };

  const handlePeriodChange = (newPeriod: string) => {
    const p: 'AM' | 'PM' = newPeriod === 'PM' ? 'PM' : 'AM';
    emitTime(`${to24HourString(hour12, p)}:${minute}`);
  };

  return (
    <WheelFrame
      ariaLabel={ariaLabel}
      containerHeight={TIME_CONTAINER_HEIGHT}
      itemHeight={TIME_ITEM_HEIGHT}
      className={cn('max-w-[260px]', className)}
      bandClassName={bandClassName}
      topMaskClassName={cn('h-6', maskClassName)}
      bottomMaskClassName={cn('h-6', maskClassName)}
    >
      {use12Hours ? (
        <>
          <WheelColumn
            items={hours12List}
            value={hour12}
            onChange={handleHour12Change}
            ariaLabel={labels?.hours ?? 'Hours'}
            disabled={disabled}
            itemHeight={TIME_ITEM_HEIGHT}
            containerHeight={TIME_CONTAINER_HEIGHT}
          />
          <div
            className="flex items-center justify-center h-full px-1 text-sm font-semibold text-slate-900 dark:text-slate-100 select-none z-10"
            aria-hidden="true"
          >
            :
          </div>
          <WheelColumn
            items={minutesList}
            value={minute}
            onChange={handleMinuteChange}
            ariaLabel={labels?.minutes ?? 'Minutes'}
            disabled={disabled}
            itemHeight={TIME_ITEM_HEIGHT}
            containerHeight={TIME_CONTAINER_HEIGHT}
          />
          <WheelColumn
            items={['AM', 'PM']}
            value={period}
            onChange={handlePeriodChange}
            ariaLabel={labels?.period ?? 'Period'}
            disabled={disabled}
            itemHeight={TIME_ITEM_HEIGHT}
            containerHeight={TIME_CONTAINER_HEIGHT}
            className="max-w-[56px]"
          />
        </>
      ) : (
        <>
          <WheelColumn
            items={hours24List}
            value={hour24}
            onChange={handleHour24Change}
            ariaLabel={labels?.hours ?? 'Hours'}
            disabled={disabled}
            itemHeight={TIME_ITEM_HEIGHT}
            containerHeight={TIME_CONTAINER_HEIGHT}
          />
          <div
            className="flex items-center justify-center h-full px-1.5 text-base font-bold text-slate-900 dark:text-slate-100 select-none z-10"
            aria-hidden="true"
          >
            :
          </div>
          <WheelColumn
            items={minutesList}
            value={minute}
            onChange={handleMinuteChange}
            ariaLabel={labels?.minutes ?? 'Minutes'}
            disabled={disabled}
            itemHeight={TIME_ITEM_HEIGHT}
            containerHeight={TIME_CONTAINER_HEIGHT}
          />
        </>
      )}
    </WheelFrame>
  );
}

export interface WheelTimePickerInputProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    'onChange' | 'value' | 'defaultValue'
  > {
  /** Controlled 24-hour "HH:mm" time string */
  value?: string;
  /** Default time for uncontrolled usage (default: "09:00") */
  defaultValue?: string;
  /** Callback fired when time changes, always emitting 24-hour "HH:mm" */
  onChange?: (time: string) => void;
  /** Initial 12-hour vs 24-hour display mode */
  use12Hours?: boolean;
  /** Show the 12h/24h toggle inside the popover header (default: true) */
  allowFormatToggle?: boolean;
  /** Minute step interval between 1 and 30 (default: 1) */
  minuteStep?: number;
  /** Accessible dialog/trigger label */
  label?: string;
  /** Error message or invalid styling flag */
  error?: string | boolean;
  /** Popover horizontal alignment relative to trigger */
  align?: 'left' | 'right';
  /** Quick time preset buttons, or `false` to hide presets */
  presets?: readonly TimePreset[] | false;
  /** Customizable UI copy */
  labels?: WheelTimePickerLabels;
  /** Slot-level class overrides */
  classNames?: WheelTimePickerClassNames;
  /** Optional custom clock icon */
  icon?: React.ReactNode;
  'data-testid'?: string;
}

/**
 * Drop-in form button trigger with a portal-mounted iOS-style Wheel Time Picker popover.
 */
export function WheelTimePickerInput({
  value: valueProp,
  defaultValue = '09:00',
  onChange,
  use12Hours = false,
  allowFormatToggle = true,
  minuteStep = 1,
  label,
  error,
  align = 'left',
  presets = DEFAULT_TIME_PRESETS,
  labels,
  classNames,
  icon,
  id,
  'data-testid': testId,
  disabled = false,
  className,
  ...props
}: WheelTimePickerInputProps) {
  const isControlled = valueProp !== undefined;
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const currentValue = isControlled ? valueProp : internalValue;
  const [internal12H, setInternal12H] = React.useState(use12Hours);

  React.useEffect(() => {
    setInternal12H(use12Hours);
  }, [use12Hours]);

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
    popoverWidth: 280,
    popoverHeight: 270,
  });

  const handleTimeChange = React.useCallback(
    (nextTime: string) => {
      if (!isControlled) {
        setInternalValue(nextTime);
      }
      onChange?.(nextTime);
    },
    [isControlled, onChange]
  );

  const displayTime = React.useMemo(
    () => formatDisplayTime(currentValue, internal12H),
    [currentValue, internal12H]
  );

  const applyPreset = (offsetMinutes: number) => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + offsetMinutes);
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    handleTimeChange(`${h}:${m}`);
  };

  return (
    <div ref={triggerRef} className={cn('relative w-full', classNames?.root)}>
      <button
        id={id}
        type="button"
        disabled={disabled}
        data-testid={testId}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={label}
        onClick={(e) => {
          e.stopPropagation();
          if (!disabled) toggle();
        }}
        className={cn(
          'flex h-10 w-full items-center justify-between rounded-xl border px-3.5 py-2 text-sm transition-all text-left outline-none cursor-pointer',
          'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100',
          'hover:border-teal-700/60 dark:hover:border-teal-400/60 focus-visible:ring-2 focus-visible:ring-teal-700/20 dark:focus-visible:ring-teal-400/20',
          error
            ? 'border-red-500/60 bg-red-50/70 dark:bg-red-950/30 focus-visible:border-red-500 focus-visible:ring-red-500/20'
            : 'border-slate-200 dark:border-slate-800',
          disabled && 'cursor-not-allowed opacity-50',
          classNames?.trigger,
          className
        )}
        {...props}
      >
        <span className="flex items-center gap-2 font-medium">
          {icon ?? (
            <ClockIcon className="h-4 w-4 text-slate-400 dark:text-slate-400 shrink-0" />
          )}
          <span className="tabular-nums font-semibold text-slate-900 dark:text-slate-100">
            {displayTime}
          </span>
        </span>
        <ChevronDownIcon
          className={cn(
            'h-3.5 w-3.5 text-slate-400 dark:text-slate-400 transition-transform duration-200 shrink-0',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      {isOpen &&
        mounted &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label={label || labels?.selectTime || 'Select time'}
            style={{
              position: 'fixed',
              top: `${coords.top}px`,
              left: `${coords.left}px`,
            }}
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className={cn(
              'rwd-popover-enter z-[9999] w-[280px] p-4 rounded-2xl',
              'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800',
              'shadow-[0_20px_50px_rgba(15,23,42,0.18)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.65)]',
              classNames?.popover
            )}
          >
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-bold tracking-[0.1em] uppercase text-slate-400 dark:text-slate-400">
                {labels?.selectTime ?? 'Select Time'}
              </span>
              {allowFormatToggle && (
                <button
                  type="button"
                  onClick={() => setInternal12H((prev) => !prev)}
                  className="text-[10px] font-semibold text-teal-700 dark:text-teal-300 hover:underline px-1.5 py-0.5 rounded bg-teal-700/10 dark:bg-teal-400/15 cursor-pointer"
                >
                  {internal12H ? '24h' : '12h (AM/PM)'}
                </button>
              )}
            </div>

            <div
              className={cn(
                'py-2 bg-slate-50/80 dark:bg-slate-950/60 rounded-xl border border-slate-100 dark:border-slate-800 px-2',
                classNames?.wheelContainer
              )}
            >
              <WheelTimePicker
                value={currentValue}
                onChange={handleTimeChange}
                use12Hours={internal12H}
                minuteStep={minuteStep}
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
                      onClick={() => applyPreset(preset.offsetMinutes)}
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
                  'px-3 py-1 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-teal-700 dark:hover:bg-teal-300 rounded-lg text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1 ml-auto',
                  classNames?.doneButton
                )}
              >
                <CheckIcon className="h-3 w-3" />
                <span>{labels?.done ?? 'Done'}</span>
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

export const WheelTimePickerPopover = WheelTimePickerInput;
