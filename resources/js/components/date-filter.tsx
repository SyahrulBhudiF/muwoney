import { CalendarDays, X } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@/components/ui/popover';
import { formatDateRange, getDatePresets, sameDateRange, type DateRange } from '@/lib/date';

type DateFilterProps = {
    value: DateRange | undefined;
    onValueChange: (value: DateRange | undefined) => void;
};

export function DateFilter({ value, onValueChange }: DateFilterProps) {
    const [today, setToday] = useState(() => new Date());
    const [month, setMonth] = useState(value?.from ?? today);
    const presets = getDatePresets(today);
    const label = presets.find((preset) => sameDateRange(value, preset.range))?.label ?? formatDateRange(value);

    return (
        <Popover
            onOpenChange={(open) => {
                if (open) {
                    const currentDay = new Date();
                    setToday(currentDay);
                    setMonth(value?.from ?? currentDay);
                }
            }}
        >
            <PopoverTrigger
                render={<Button type="button" variant="outline" className="h-[38px] rounded-lg bg-card px-3" />}
            >
                <CalendarDays aria-hidden="true" /> {label}
            </PopoverTrigger>
            <PopoverContent
                align="start"
                className="max-h-(--available-height) w-[min(36rem,calc(100vw-2rem))] gap-0 overflow-y-auto rounded-xl p-0"
            >
                <PopoverTitle className="sr-only">Filter by date</PopoverTitle>
                <div className="flex flex-col sm:flex-row">
                    <div className="border-b border-border p-3 sm:w-36 sm:shrink-0 sm:border-r sm:border-b-0">
                        <p className="mb-2 text-xs text-muted-foreground">Presets</p>
                        <div className="flex gap-1 overflow-x-auto sm:flex-col">
                            {presets.map((preset) => (
                                <Button
                                    key={preset.label}
                                    type="button"
                                    variant="ghost"
                                    aria-pressed={sameDateRange(value, preset.range)}
                                    className="h-8 shrink-0 justify-start rounded-md px-2 font-normal aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:hover:bg-primary aria-pressed:hover:text-primary-foreground dark:aria-pressed:hover:bg-primary"
                                    onClick={() => {
                                        onValueChange(preset.range);
                                        setMonth(preset.range?.from ?? today);
                                    }}
                                >
                                    {preset.label}
                                </Button>
                            ))}
                        </div>
                    </div>
                    <div className="min-w-0 flex-1 p-3">
                        <Calendar
                            mode="range"
                            selected={value}
                            onSelect={onValueChange}
                            month={month}
                            onMonthChange={setMonth}
                            weekStartsOn={1}
                            fixedWeeks
                            buttonVariant="outline"
                            classNames={{ day: 'group/day relative h-9 w-full rounded-md p-0 text-center select-none' }}
                            className="w-full p-0 [--cell-radius:var(--radius-md)] [&_[data-day]]:aspect-auto [&_[data-day]]:h-9"
                        />
                        <div className="mt-2 flex justify-end">
                            <Button
                                type="button"
                                variant="ghost"
                                className="rounded-md"
                                onClick={() => onValueChange(undefined)}
                            >
                                <X aria-hidden="true" /> Clear
                            </Button>
                        </div>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}
