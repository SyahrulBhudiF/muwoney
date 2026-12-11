import type { ComponentProps } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const toneVariants = cva('', {
    variants: {
        tone: {
            positive: '[--card-tone:var(--positive)] [--card-fold:var(--positive-fold)]',
            income: '[--card-tone:var(--income)] [--card-fold:var(--income-fold)]',
            needs: '[--card-tone:var(--needs)] [--card-fold:var(--needs-fold)]',
            wants: '[--card-tone:var(--wants)] [--card-fold:var(--wants-fold)]',
            future: '[--card-tone:var(--future)] [--card-fold:var(--future-fold)]',
        },
    },
    defaultVariants: {
        tone: 'positive',
    },
});

const rupiah = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

type TransactionCardProps = Omit<ComponentProps<'div'>, 'children'> &
    VariantProps<typeof toneVariants> & {
        amount: number;
        category: string;
        label?: string;
    };

function TransactionCard({ amount, category, tone, label = 'Transaction', className, ...props }: TransactionCardProps) {
    return (
        <div className={cn('relative h-[150px] w-50 text-foreground', toneVariants({ tone }), className)} {...props}>
            <Card className="relative h-full gap-0 rounded-none bg-transparent py-0 shadow-none ring-0">
                <svg viewBox="0 0 200 150" className="absolute inset-0 size-full" aria-hidden>
                    <path
                        className="fill-(--card-tone)"
                        d="M8 0H192A8 8 0 0 1 200 8V120L170 150H8A8 8 0 0 1 0 142V8A8 8 0 0 1 8 0Z"
                    />
                    <path
                        className="fill-(--card-fold) opacity-55"
                        d="M8 0H192A8 8 0 0 1 200 8V24H0V8A8 8 0 0 1 8 0Z"
                    />
                    <path className="fill-black/6" d="M200 120V124L174 150H170Z" />
                    <path className="fill-(--card-fold)" d="M170 150V126A6 6 0 0 1 176 120H200Z" />
                    <path
                        className="fill-none stroke-white/60"
                        d="M170.75 150V126.75A6 6 0 0 1 176.75 120.75H200"
                        strokeWidth="1.5"
                    />
                </svg>

                <div className="relative px-4 pt-[37px]">
                    <p className="text-lg">{label}</p>
                    <p className="mt-0.5 text-2xl font-bold">{rupiah.format(amount)}</p>
                    <p className="mt-1.5 text-[15px] text-muted-foreground dark:text-foreground/85">{category}</p>
                </div>
            </Card>
        </div>
    );
}

export { TransactionCard };
