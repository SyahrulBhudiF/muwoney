import { Search } from 'lucide-react';
import type { ComponentProps } from 'react';

import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export function SearchInput({ className, ...props }: ComponentProps<typeof Input>) {
    return (
        <div className={cn('relative w-full', className)}>
            <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
            />
            <Input className="h-[38px] rounded-lg bg-card pl-9" {...props} />
        </div>
    );
}
