# react-wheel-datetime

Accessible, iOS `UIPickerView`-style drum wheel **Date** and **Time** pickers for **React** and **Next.js** — zero runtime dependencies, native CSS scroll-snap physics, portal-mounted smart popovers, and seamless Light & Dark mode support.

## Why `react-wheel-datetime`?

Most React date/time pickers either pull in heavy calendar grids and date libraries or ship rigid, unstyled mobile modals. `react-wheel-datetime` gives you tactile, native-feeling scroll-snap wheels that work smoothly with mouse wheels, trackpads, touch gestures, and keyboards:

- **Zero runtime dependencies** — no `date-fns`, `dayjs`, or icon-library lock-in.
- **Native CSS `scroll-snap` physics** — smooth momentum scrolling with debounced center-band snapping.
- **Smart Portal Popovers** — `WheelDatePickerInput` and `WheelTimePickerInput` mount via `createPortal`, clamp inside the viewport, and auto-flip above/below the trigger.
- **Leap-Year & Month-Length Aware** — switching from Jan 31 to Feb automatically clamps days to 28/29.
- **24h & 12h AM/PM Modes** — toggle between 24-hour and 12-hour wheels with configurable `minuteStep`.
- **Keyboard & Screen-Reader Accessible** — `role="listbox"`, `role="option"`, `aria-activedescendant`, `ArrowUp`/`ArrowDown`/`PageUp`/`PageDown`/`Home`/`End`, and `Escape` dismissal.
- **Light & Dark Mode Ready** — works out of the box with Tailwind's `.dark` class and includes an optional stylesheet (`react-wheel-datetime/styles.css`).
- **Composable Primitives** — build your own custom drum pickers using the exported `WheelFrame` and `WheelColumn` primitives.

## Installation

```bash
npm install react-wheel-datetime
```

```bash
# or with pnpm / yarn
pnpm add react-wheel-datetime
yarn add react-wheel-datetime
```

Import the optional stylesheet once in your root layout or global CSS (recommended for hidden WebKit scrollbars, CSS variables, and popover entrance animation):

```tsx
import 'react-wheel-datetime/styles.css';
```

> **Next.js App Router:** The compiled bundle includes the `'use client';` directive, so components can be imported directly inside Client Components.

## Quick Start

```tsx
'use client';

import * as React from 'react';
import {
  WheelDatePickerInput,
  WheelTimePickerInput,
} from 'react-wheel-datetime';
import 'react-wheel-datetime/styles.css';

export function BookingForm() {
  const [date, setDate] = React.useState('2026-10-25');
  const [time, setTime] = React.useState('09:30');

  return (
    <div className="flex flex-col gap-4 max-w-xs">
      <WheelDatePickerInput
        label="Appointment Date"
        value={date}
        onChange={(isoDate) => setDate(isoDate)}
      />

      <WheelTimePickerInput
        label="Appointment Time"
        value={time}
        onChange={setTime}
        use12Hours
        minuteStep={5}
      />
    </div>
  );
}
```

### Inline Wheel Usage (Without Popover)

```tsx
import { WheelDatePicker, WheelTimePicker } from 'react-wheel-datetime';

export function InlinePickers() {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <WheelDatePicker defaultValue="2026-06-15" onChange={(iso) => console.log(iso)} />
      <WheelTimePicker defaultValue="14:00" minuteStep={15} onChange={(t) => console.log(t)} />
    </div>
  );
}
```

### Custom Wheel with `WheelFrame` & `WheelColumn`

```tsx
import * as React from 'react';
import { WheelFrame, WheelColumn } from 'react-wheel-datetime';

export function PriorityWheel() {
  const [priority, setPriority] = React.useState('Medium');

  return (
    <WheelFrame ariaLabel="Select priority" className="max-w-[180px]">
      <WheelColumn
        items={['Low', 'Medium', 'High', 'Urgent']}
        value={priority}
        onChange={setPriority}
        ariaLabel="Priority"
      />
    </WheelFrame>
  );
}
```

## Props API

### `WheelDatePicker`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string \| Date \| null` | `undefined` | Controlled ISO date (`"YYYY-MM-DD"`) or `Date` object |
| `defaultValue` | `string \| Date \| null` | `undefined` | Initial date for uncontrolled usage |
| `onChange` | `(dateString: string, date: Date) => void` | `undefined` | Called whenever the selected date changes |
| `minYear` | `number` | `currentYear - 10` | Minimum selectable year |
| `maxYear` | `number` | `currentYear + 10` | Maximum selectable year |
| `monthNames` | `readonly string[]` | `['Jan', ..., 'Dec']` | Custom 12-item array for localized month labels |
| `labels` | `{ month?, day?, year? }` | English defaults | Accessible column `aria-label` overrides |
| `disabled` | `boolean` | `false` | Disables scrolling, clicks, and keyboard navigation |
| `className` | `string` | `undefined` | Extra classes for the outer wheel frame |
| `bandClassName` | `string` | `undefined` | Class overrides for the center selection band |
| `maskClassName` | `string` | `undefined` | Class overrides for top/bottom fade masks |

### `WheelDatePickerInput` (alias: `WheelDatePickerPopover`)

Accepts all `WheelDatePicker` date props (`value`, `defaultValue`, `onChange`, `minYear`, `maxYear`, `monthNames`) plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `undefined` | Accessible label for trigger input and popover dialog |
| `placeholder` | `string` | `'Select date'` | Text shown when no value is set |
| `error` | `string \| boolean` | `undefined` | Applies error border/background styling |
| `align` | `'left' \| 'right'` | `'left'` | Horizontal alignment of the portal popover |
| `presets` | `readonly DatePreset[] \| false` | Today, Tomorrow, +1 Wk | Quick-jump buttons or `false` to hide |
| `labels` | `WheelDatePickerLabels` | English defaults | Custom copy for `selectDate`, `done`, `month`, `day`, `year` |
| `classNames` | `WheelDatePickerClassNames` | `undefined` | Slot overrides (`root`, `trigger`, `popover`, `wheelContainer`, `wheel`, `band`, `presetButton`, `doneButton`) |
| `icon` | `React.ReactNode` | Built-in SVG | Custom trigger icon |

### `WheelTimePicker`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | `undefined` | Controlled 24-hour `"HH:mm"` string |
| `defaultValue` | `string` | `'09:00'` | Initial time for uncontrolled usage |
| `onChange` | `(time: string) => void` | `undefined` | Always emits 24-hour `"HH:mm"` string |
| `use12Hours` | `boolean` | `false` | Shows 12-hour + `AM`/`PM` columns |
| `minuteStep` | `number` | `1` | Minute interval (`1` to `30`) |
| `labels` | `{ hours?, minutes?, period? }` | English defaults | Accessible column `aria-label` overrides |
| `disabled` | `boolean` | `false` | Disables interaction |
| `className` | `string` | `undefined` | Extra classes for the outer wheel frame |
| `bandClassName` | `string` | `undefined` | Class overrides for the center selection band |
| `maskClassName` | `string` | `undefined` | Class overrides for top/bottom fade masks |

### `WheelTimePickerInput` (alias: `WheelTimePickerPopover`)

Accepts `WheelTimePicker` props plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `allowFormatToggle` | `boolean` | `true` | Shows the `12h (AM/PM)` / `24h` toggle in the popover header |
| `label` | `string` | `undefined` | Accessible label for trigger button and popover dialog |
| `error` | `string \| boolean` | `undefined` | Applies error border/background styling |
| `align` | `'left' \| 'right'` | `'left'` | Horizontal alignment of the portal popover |
| `presets` | `readonly TimePreset[] \| false` | Now, +30m, +1h | Quick-jump buttons or `false` to hide |
| `labels` | `WheelTimePickerLabels` | English defaults | Custom copy for `selectTime`, `done`, `hours`, `minutes`, `period` |
| `classNames` | `WheelTimePickerClassNames` | `undefined` | Slot overrides (`root`, `trigger`, `popover`, `wheelContainer`, `wheel`, `band`, `presetButton`, `doneButton`) |
| `icon` | `React.ReactNode` | Built-in SVG | Custom trigger icon |

## Customization (Tailwind CSS & Light/Dark Mode)

### Light & Dark Mode

All components include Tailwind `dark:` classes (e.g., `bg-white dark:bg-slate-900`) and respond automatically when `.dark` is toggled on `<html>` or any ancestor element.

If you use Tailwind v4, ensure `@source` scans `node_modules/react-wheel-datetime` in your global CSS so utility classes used by the package are generated:

```css
@import "tailwindcss";
@source "../node_modules/react-wheel-datetime/dist";
```

### Slot-Level Styling

Override any part of the trigger or popover without fighting CSS specificity:

```tsx
<WheelDatePickerInput
  classNames={{
    trigger: 'rounded-full border-zinc-300 dark:border-zinc-700',
    popover: 'rounded-3xl shadow-2xl',
    band: 'bg-emerald-500/15 border-emerald-500/30',
    doneButton: 'text-emerald-600 dark:text-emerald-400',
  }}
/>
```

## Contributing

Contributions are welcome!

1. Fork the repository and create a branch from `main`.
2. Install dependencies: `npm install`
3. Run typecheck and build: `npm run typecheck && npm run build`
4. Open a Pull Request describing your change clearly.

## License

[MIT](./LICENSE) © 2026 Saad Larouchi
