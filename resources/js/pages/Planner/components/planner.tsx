import { addDays, addWeeks, format, isSameDay, startOfDay } from 'date-fns';
import { ChevronLeft, ChevronRight, Grid2X2, List } from 'lucide-react';
import { useState, type ReactNode } from 'react';

import { DateFilter } from '@/components/date-filter';
import { SearchInput } from '@/components/search-input';
import { TransactionCard } from '@/components/transaction-card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useIsMobile } from '@/hooks/use-mobile';
import { categories, type Category } from '@/lib/categories';
import { formatAmount } from '@/lib/currency';
import { formatWeek, getWeekDays, isWithinDateRange, type DateRange } from '@/lib/date';

type Transaction = {
    day: number;
    title: string;
    amount: number;
    category: Category;
    detail: string;
    kind?: 'planned' | 'due';
};

const sampleTransactions: Transaction[] = [
    { day: -2, title: 'Books', amount: -90_000, category: 'wants', detail: 'Shopping' },
    { day: 0, title: 'Payday', amount: 8_000_000, category: 'income', detail: 'Salary' },
    { day: 0, title: 'Rent', amount: -1_800_000, category: 'needs', detail: 'Housing · recurring' },
    { day: 1, title: 'Lunch', amount: -35_000, category: 'needs', detail: 'Food' },
    { day: 1, title: 'Coffee', amount: -28_000, category: 'wants', detail: 'Drinks' },
    { day: 2, title: 'Groceries', amount: -150_000, category: 'needs', detail: 'Food' },
    { day: 2, title: 'Cinema', amount: -60_000, category: 'wants', detail: 'Entertainment' },
    { day: 3, title: 'Savings', amount: 500_000, category: 'future', detail: 'Planned · savings', kind: 'planned' },
    { day: 4, title: 'Internet', amount: -250_000, category: 'needs', detail: 'Due · monthly', kind: 'due' },
    { day: 5, title: 'Music', amount: -55_000, category: 'wants', detail: 'Due · monthly', kind: 'due' },
];

export function Planner({
    selectedCategories,
    filters,
}: {
    selectedCategories: readonly Category[];
    filters: ReactNode;
}) {
    const [today] = useState(() => startOfDay(new Date()));
    const [week, setWeek] = useState(() => getWeekDays(today)[0]);
    const [search, setSearch] = useState('');
    const [dateRange, setDateRange] = useState<DateRange | undefined>(() => {
        const days = getWeekDays(today);
        return { from: days[0], to: days[6] };
    });
    const [view, setView] = useState<'planner' | 'log'>('planner');
    const isMobile = useIsMobile();
    const activeView = isMobile ? 'log' : view;
    const sampleWeek = getWeekDays(today)[0];
    const days = getWeekDays(week).map((date) => ({
        date,
        transactions: sampleTransactions.filter(
            (transaction) =>
                isSameDay(date, addDays(sampleWeek, transaction.day)) &&
                selectedCategories.includes(transaction.category),
        ),
    }));
    const query = search.trim().toLowerCase();
    const matches = [...new Set(sampleTransactions.map((transaction) => transaction.day))]
        .sort((a, b) => a - b)
        .map((day) => {
            const date = addDays(sampleWeek, day);
            return {
                date,
                transactions: isWithinDateRange(date, dateRange)
                    ? sampleTransactions.filter(
                          (transaction) =>
                              transaction.day === day &&
                              selectedCategories.includes(transaction.category) &&
                              `${transaction.title} ${transaction.category} ${transaction.detail}`
                                  .toLowerCase()
                                  .includes(query),
                      )
                    : [],
            };
        });

    return (
        <Tabs
            value={activeView}
            onValueChange={(value) => {
                if (value === 'planner' || value === 'log') setView(value);
            }}
            className="gap-0"
        >
            <div className="flex flex-wrap items-center gap-2 pt-5">
                {activeView === 'planner' ? (
                    <>
                        <div className="flex h-[38px] items-center rounded-lg border border-border bg-card">
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                aria-label="Previous week"
                                onClick={() => setWeek(addWeeks(week, -1))}
                            >
                                <ChevronLeft />
                            </Button>
                            <span className="min-w-24 text-center text-xs font-medium tabular-nums">
                                {formatWeek(week)}
                            </span>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                aria-label="Next week"
                                onClick={() => setWeek(addWeeks(week, 1))}
                            >
                                <ChevronRight />
                            </Button>
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            className="h-[38px] rounded-lg bg-card"
                            onClick={() => setWeek(sampleWeek)}
                        >
                            Today
                        </Button>
                    </>
                ) : (
                    <DateFilter value={dateRange} onValueChange={setDateRange} />
                )}
                {filters}
                <TabsList aria-label="Planner view" className="ml-auto hidden h-[38px] rounded-lg md:inline-flex">
                    <TabsTrigger value="planner" className="rounded-md px-3">
                        <Grid2X2 /> Planner
                    </TabsTrigger>
                    <TabsTrigger value="log" className="rounded-md px-3">
                        <List /> Compact log
                    </TabsTrigger>
                </TabsList>
            </div>
            <TabsContent value="planner" className="mt-5 min-w-0">
                <p className="mb-2 text-xs text-muted-foreground min-[1400px]:hidden">
                    Scroll horizontally to see the full week
                </p>
                <section
                    className="snap-x snap-proximity overflow-x-auto rounded-lg focus-visible:outline-2 focus-visible:outline-ring"
                    aria-label="Weekly planner"
                >
                    <div className="grid min-w-[1050px] grid-cols-7 gap-1">
                        {days.map(({ date, transactions }) => {
                            const total = transactions.reduce((sum, transaction) => sum + transaction.amount, 0);
                            const isToday = isSameDay(date, today);
                            const description =
                                transactions.length === 0
                                    ? 'No activity'
                                    : transactions.every((transaction) => transaction.kind === 'planned')
                                      ? 'Planned savings'
                                      : transactions.every((transaction) => transaction.kind === 'due')
                                        ? 'Upcoming bill'
                                        : `${transactions.length} ${transactions.length === 1 ? 'item' : 'items'}`;
                            return (
                                <section
                                    key={date.toISOString()}
                                    aria-label={format(date, 'EEEE, MMMM d')}
                                    className={`min-h-[480px] snap-start rounded-lg px-1.5 pt-3 pb-4 ${isToday ? 'bg-accent/40' : ''}`}
                                >
                                    <div className="border-b border-border pb-2">
                                        <p className="text-[10px] text-muted-foreground">{format(date, 'EEE')}</p>
                                        <div className="flex items-center justify-between gap-1">
                                            <h2 className="text-3xl font-bold tabular-nums">{format(date, 'd')}</h2>
                                            {isToday && <span className="text-[9px] text-muted-foreground">TODAY</span>}
                                        </div>
                                        <p className="mt-1 text-xs font-semibold tabular-nums">
                                            {formatAmount(
                                                total,
                                                total > 0 &&
                                                    !transactions.every(
                                                        (transaction) => transaction.kind === 'planned',
                                                    ),
                                            )}
                                        </p>
                                        <p className="mt-1 min-h-3 text-[9px] text-muted-foreground">{description}</p>
                                    </div>
                                    <div className="mt-4 flex flex-col gap-3">
                                        {transactions.map((transaction, index) => (
                                            <TransactionCard
                                                key={transaction.title}
                                                compact
                                                className={index % 2 === 0 ? 'rotate-[-2deg]' : 'rotate-[2deg]'}
                                                tone={
                                                    transaction.category === 'income'
                                                        ? 'positive'
                                                        : transaction.category
                                                }
                                                amount={transaction.amount}
                                                label={transaction.title}
                                                category={transaction.detail}
                                                displayAmount={formatAmount(
                                                    transaction.kind
                                                        ? Math.abs(transaction.amount)
                                                        : transaction.amount,
                                                    !transaction.kind,
                                                )}
                                            />
                                        ))}
                                        <Button
                                            type="button"
                                            variant="outline"
                                            disabled
                                            className="h-9 w-full rounded-lg border-dashed bg-transparent text-xs font-normal"
                                        >
                                            + Add note
                                        </Button>
                                    </div>
                                </section>
                            );
                        })}
                    </div>
                </section>
            </TabsContent>
            <TabsContent value="log" className="mt-5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                    <SearchInput
                        aria-label="Search transactions"
                        placeholder={isMobile ? 'Search…' : 'Search transactions…'}
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        className="min-w-36 flex-1 sm:max-w-xs"
                    />
                </div>
                <div className="mt-5 space-y-5">
                    {matches.map(
                        ({ date, transactions }) =>
                            transactions.length > 0 && (
                                <section key={date.toISOString()}>
                                    <h2 className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                        {format(date, 'EEE · d MMM')}
                                    </h2>
                                    <div className="space-y-1">
                                        {transactions.map((transaction) => (
                                            <div
                                                key={transaction.title}
                                                className="flex min-h-12 items-center gap-3 rounded-lg bg-card px-3 py-2 text-sm"
                                            >
                                                <span
                                                    className={`size-7 shrink-0 rounded-md ${categories.find((category) => category.value === transaction.category)?.color}`}
                                                    aria-hidden
                                                />
                                                <span className="min-w-0 flex-1">
                                                    <span className="block truncate font-medium">
                                                        {transaction.title}
                                                    </span>
                                                    <span className="block truncate text-xs text-muted-foreground sm:hidden">
                                                        {transaction.category} / {transaction.detail}
                                                    </span>
                                                </span>
                                                <span className="hidden text-xs text-muted-foreground sm:block">
                                                    {transaction.category} / {transaction.detail}
                                                </span>
                                                <span className="ml-auto text-right text-xs font-semibold tabular-nums sm:text-sm">
                                                    {formatAmount(transaction.amount, true)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            ),
                    )}
                    {!matches.some(({ transactions }) => transactions.length > 0) && (
                        <p className="py-8 text-sm text-muted-foreground">No sample transactions match this view.</p>
                    )}
                </div>
            </TabsContent>
            <div className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground">
                Sample data · Frontend preview
            </div>
        </Tabs>
    );
}
