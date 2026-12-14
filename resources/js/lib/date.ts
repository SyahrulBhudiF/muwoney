import {
    addDays,
    endOfMonth,
    endOfWeek,
    format,
    isSameDay,
    isSameMonth,
    isSameYear,
    startOfDay,
    startOfMonth,
    startOfWeek,
    subDays,
    subMonths,
    subWeeks,
} from 'date-fns';

export type DateRange = { from: Date | undefined; to?: Date | undefined };

export function getWeekDays(date: Date): Date[] {
    const start = startOfWeek(date, { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, day) => addDays(start, day));
}

export function formatWeek(date: Date): string {
    const days = getWeekDays(date);
    const start = days[0];
    const end = days[6];
    if (isSameMonth(start, end)) return `${format(start, 'd')}–${format(end, 'd MMM')}`;
    if (isSameYear(start, end)) return `${format(start, 'd MMM')} – ${format(end, 'd MMM')}`;
    return `${format(start, 'd MMM yyyy')} – ${format(end, 'd MMM yyyy')}`;
}

export function isWithinDateRange(date: Date, range: DateRange | undefined): boolean {
    const day = startOfDay(date);
    return (!range?.from || day >= startOfDay(range.from)) && (!range?.to || day <= startOfDay(range.to));
}

export function getDatePresets(date: Date): { label: string; range: DateRange | undefined }[] {
    const today = startOfDay(date);
    const weekOptions = { weekStartsOn: 1 } as const;
    const lastWeek = subWeeks(today, 1);
    const lastMonth = subMonths(today, 1);

    return [
        { label: 'All Time', range: undefined },
        { label: 'Today', range: { from: today, to: today } },
        { label: 'Yesterday', range: { from: subDays(today, 1), to: subDays(today, 1) } },
        {
            label: 'This Week',
            range: { from: startOfWeek(today, weekOptions), to: startOfDay(endOfWeek(today, weekOptions)) },
        },
        {
            label: 'Last Week',
            range: { from: startOfWeek(lastWeek, weekOptions), to: startOfDay(endOfWeek(lastWeek, weekOptions)) },
        },
        { label: 'Last 7 Days', range: { from: subDays(today, 6), to: today } },
        { label: 'This Month', range: { from: startOfMonth(today), to: startOfDay(endOfMonth(today)) } },
        { label: 'Last Month', range: { from: startOfMonth(lastMonth), to: startOfDay(endOfMonth(lastMonth)) } },
        { label: 'Last 30 Days', range: { from: subDays(today, 29), to: today } },
    ];
}

export function sameDateRange(a: DateRange | undefined, b: DateRange | undefined): boolean {
    if (!a || !b) return !a && !b;
    return !!a.from && !!a.to && !!b.from && !!b.to && isSameDay(a.from, b.from) && isSameDay(a.to, b.to);
}

export function formatDateRange(value: DateRange | undefined): string {
    if (!value?.from) return 'All Time';
    if (!value.to || isSameDay(value.from, value.to)) return format(value.from, 'MMM d, yyyy');
    return `${format(value.from, 'MMM d, yyyy')} – ${format(value.to, 'MMM d, yyyy')}`;
}
