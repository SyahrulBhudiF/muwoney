import { Check, ChevronDown } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@/components/ui/popover';

export type FilterOption<T extends string> = {
    value: T;
    label: string;
    color?: string;
};

type FilterProps<T extends string> = {
    options: readonly FilterOption<T>[];
    value: readonly T[];
    onValueChange: (value: T[]) => void;
};

export function FilterOptions<T extends string>({ options, value, onValueChange }: FilterProps<T>) {
    return (
        <ul className="flex flex-col gap-0.5">
            {options.map((option) => {
                const selected = value.includes(option.value);

                return (
                    <li key={option.value}>
                        <Button
                            type="button"
                            variant="ghost"
                            aria-pressed={selected}
                            className="h-8 w-full justify-start gap-3 rounded-lg px-0 text-sm font-normal"
                            onClick={() =>
                                onValueChange(
                                    selected ? value.filter((item) => item !== option.value) : [...value, option.value],
                                )
                            }
                        >
                            {option.color && (
                                <span className={`size-4 shrink-0 rounded-sm ${option.color}`} aria-hidden="true" />
                            )}
                            <span>{option.label}</span>
                            {selected && <Check className="ml-auto text-muted-foreground" aria-hidden="true" />}
                        </Button>
                    </li>
                );
            })}
        </ul>
    );
}

export function FilterPopover<T extends string>(props: FilterProps<T>) {
    return (
        <Popover>
            <PopoverTrigger
                render={<Button type="button" variant="outline" className="h-[38px] rounded-lg bg-card px-3" />}
            >
                Filter <ChevronDown aria-hidden="true" />
            </PopoverTrigger>
            <PopoverContent align="start" className="w-56 gap-2 rounded-lg p-3">
                <PopoverTitle className="text-xs font-medium text-muted-foreground">Categories</PopoverTitle>
                <FilterOptions {...props} />
            </PopoverContent>
        </Popover>
    );
}
