import { Head } from '@inertiajs/react';
import { useState } from 'react';
import type { DateRange } from 'react-day-picker';

import { DateFilter } from '@/components/date-filter';
import { FilterOptions, FilterPopover } from '@/components/filter';
import { AppLayout } from '@/layouts/app-layout';

const categories = [
    { value: 'income', label: 'Income', color: 'bg-[#a7cf9f] dark:bg-[#476a45]' },
    { value: 'needs', label: 'Needs', color: 'bg-needs' },
    { value: 'wants', label: 'Wants', color: 'bg-wants' },
    { value: 'future', label: 'Future', color: 'bg-future' },
] as const;

type Category = (typeof categories)[number]['value'];

export default function Welcome() {
    const [selectedCategories, setSelectedCategories] = useState<Category[]>(
        categories.map((category) => category.value),
    );
    const [dateRange, setDateRange] = useState<DateRange>();
    const filterProps = { options: categories, value: selectedCategories, onValueChange: setSelectedCategories };

    return (
        <AppLayout sidebarFilters={<FilterOptions {...filterProps} />}>
            <Head title="My money" />
            <div className="min-w-0 flex-1">
                <header className="border-b border-border pr-10 pb-5">
                    <h1 className="text-3xl font-bold tracking-tight">My money</h1>
                    <p className="mt-1 text-[13px] text-muted-foreground">Your personal workspace</p>
                </header>
                <div className="flex flex-wrap gap-2 pt-5">
                    <FilterPopover {...filterProps} />
                    <DateFilter value={dateRange} onValueChange={setDateRange} />
                </div>
                <div className="py-10 text-sm text-muted-foreground">Your planner will appear here.</div>
            </div>
        </AppLayout>
    );
}
