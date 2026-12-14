import { Head } from '@inertiajs/react';
import { useState } from 'react';

import { FilterOptions, FilterPopover } from '@/components/filter';
import { AppLayout } from '@/layouts/app-layout';
import { categories, type Category } from '@/lib/categories';
import { formatCurrency } from '@/lib/currency';
import { Planner } from '@/pages/Planner/components/planner';

export default function Welcome() {
    const [selectedCategories, setSelectedCategories] = useState<Category[]>(
        categories.map((category) => category.value),
    );
    const filterProps = { options: categories, value: selectedCategories, onValueChange: setSelectedCategories };

    return (
        <AppLayout sidebarFilters={<FilterOptions {...filterProps} />}>
            <Head title="My money" />
            <div className="min-w-0 flex-1">
                <header className="flex flex-wrap items-end justify-between gap-3 border-b border-border pr-10 pb-5">
                    <div className="pl-[42px] sm:pl-0">
                        <h1 className="text-3xl font-bold tracking-tight">My money</h1>
                        <p className="mt-1 text-[13px] text-muted-foreground">Sample period · Frontend preview</p>
                    </div>
                    <div className="sm:text-right">
                        <p className="text-[10px] tracking-wide text-muted-foreground uppercase">Sample balance</p>
                        <p className="text-xl font-bold tabular-nums">{formatCurrency(3_700_000, 'IDR', 'id-ID')}</p>
                    </div>
                </header>
                <Planner selectedCategories={selectedCategories} filters={<FilterPopover {...filterProps} />} />
            </div>
        </AppLayout>
    );
}
