import { useId, type ComponentProps } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const cardFillVariants = cva('', {
    variants: {
        tone: {
            positive: 'fill-positive',
            income: 'fill-income',
            needs: 'fill-needs',
            wants: 'fill-wants',
            future: 'fill-future',
        },
    },
    defaultVariants: {
        tone: 'positive',
    },
});

const foldVariants = cva('', {
    variants: {
        tone: {
            positive: 'fill-positive-fold stroke-positive-fold',
            income: 'fill-income-fold stroke-income-fold',
            needs: 'fill-needs-fold stroke-needs-fold',
            wants: 'fill-wants-fold stroke-wants-fold',
            future: 'fill-future-fold stroke-future-fold',
        },
    },
    defaultVariants: {
        tone: 'positive',
    },
});

const cardPath =
    'M6 0H154A6 6 0 0 1 160 6V114A6 6 0 0 1 154 120H6A6 6 0 0 1 0 114V6A6 6 0 0 1 6 0Z' +
    'M141 98H160V120H141A3 3 0 0 1 138 117V101A3 3 0 0 1 141 98Z';

const rupiah = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

type TransactionCardProps = Omit<ComponentProps<'div'>, 'children'> &
    VariantProps<typeof cardFillVariants> & {
        amount: number;
        category: string;
        label?: string;
    };

function TransactionCard({ amount, category, tone, label = 'Transaction', className, ...props }: TransactionCardProps) {
    const notchId = `${useId().replace(/:/g, '')}-notch`;

    return (
        <div className={cn('relative h-[120px] w-40 text-foreground', className)} {...props}>
            <Card className="relative h-full gap-0 overflow-hidden rounded-none bg-transparent py-0 shadow-none ring-0">
                <svg viewBox="0 0 160 120" className="absolute inset-0 size-full" aria-hidden>
                    <defs>
                        <clipPath id={notchId}>
                            <path d="M141 98H160V120H141A3 3 0 0 1 138 117V101A3 3 0 0 1 141 98Z" />
                        </clipPath>
                    </defs>
                    <path className={cardFillVariants({ tone })} fillRule="evenodd" d={cardPath} />
                    <g clipPath={`url(#${notchId})`}>
                        <polygon
                            points="138,98 160,98 138,120"
                            className="fill-white/60 stroke-white/60"
                            strokeWidth="2"
                            strokeLinejoin="round"
                        />
                        <polygon
                            points="141.7,101.7 156.3,101.7 141.7,116.3"
                            className={foldVariants({ tone })}
                            strokeWidth="6"
                            strokeLinejoin="round"
                        />
                    </g>
                </svg>

                <div aria-hidden className="relative h-[19px] w-full rounded-t-md bg-foreground/10" />
                <div className="relative px-4 pt-3 pb-4">
                    <p className="text-[13px] font-medium">{label}</p>
                    <p className="text-[19px] leading-7 font-bold tracking-tight">{rupiah.format(amount)}</p>
                    <p className="mt-2 text-[11px] opacity-40">{category}</p>
                </div>
            </Card>
        </div>
    );
}

export { TransactionCard };
