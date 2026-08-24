# Date helpers

The pickers work in **local time** and format by hand. `toISOString()` converts to UTC, which
shifts the date across midnight for anyone east or west of it, the classic date-picker
off-by-one. These helpers are exported because the same trap catches application code.

```ts
import {
  toISODate, toISOTime, toISODateTime,
  parseISODate, parseISOTime, parseISODateTime,
  startOfDay, isSameDay, isBefore, isAfter,
  addMonths, buildMonth, weekdayLabels, monthLabel,
  formatDate, localeUses24Hour, clampDate,
} from '@nativework/core';
```

## Formatting

```ts
toISODate(new Date());       // "2026-08-23" , local, not UTC
toISOTime(new Date());       // "07:30"
toISODateTime(new Date());   // "2026-08-23T07:30"
```

## Parsing

```ts
parseISODate('2026-08-23');            // Date at local midnight, or null
parseISOTime('07:30');                 // { hour: 7, minute: 30 }, or null
parseISODateTime('2026-08-23T07:30');  // Date, or null
```

All three return `null` rather than an `Invalid Date`, so a bad value fails a check instead of
propagating.

## Comparing

```ts
startOfDay(date);
isSameDay(a, b);          // null-safe
isBefore(a, b);           // day-level, ignores the time
isAfter(a, b);
clampDate(date, min, max);
```

## Calendars

```ts
buildMonth(2026, 7, 1);   // 42 days: always six rows, so the grid never jumps
addMonths(date, -1);
weekdayLabels('en-GB', 1);   // ['M', 'T', 'W', 'T', 'F', 'S', 'S']
monthLabel(date, 'en-GB');   // "August 2026"
```

`buildMonth` returns `{ date, day, iso, inMonth, isToday }` for each cell, including the
leading and trailing days from the neighbouring months.

## Locale

```ts
formatDate(date, 'en-GB', { dateStyle: 'medium' });
localeUses24Hour('en-GB');   // true, asks Intl whether the short format has a meridiem
```

`localeUses24Hour` is how the [TimePicker](/components/time-picker) decides its default clock.
