export const categories = [
    { value: 'income', label: 'Income', color: 'bg-positive' },
    { value: 'needs', label: 'Needs', color: 'bg-needs' },
    { value: 'wants', label: 'Wants', color: 'bg-wants' },
    { value: 'future', label: 'Future', color: 'bg-future' },
] as const;

export type Category = (typeof categories)[number]['value'];
