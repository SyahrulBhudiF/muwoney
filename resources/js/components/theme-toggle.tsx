import { Moon, Sun } from 'lucide-react';
import { useSyncExternalStore } from 'react';

import { Button } from '@/components/ui/button';

function subscribe(onChange: () => void) {
    const observer = new MutationObserver(onChange);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
}

export function ThemeToggle() {
    const dark = useSyncExternalStore(
        subscribe,
        () => document.documentElement.classList.contains('dark'),
        () => false,
    );

    return (
        <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Dark mode"
            aria-pressed={dark}
            className="relative shrink-0 rounded-lg motion-reduce:transition-none"
            onClick={() => {
                const nextDark = !document.documentElement.classList.contains('dark');
                document.documentElement.classList.toggle('dark', nextDark);
                try {
                    localStorage.setItem('muwoney-theme', nextDark ? 'dark' : 'light');
                } catch {
                    // The theme still works for this visit if storage is unavailable.
                }
            }}
        >
            <Sun
                aria-hidden="true"
                className="rotate-0 scale-100 motion-safe:transition-transform motion-safe:duration-300 dark:-rotate-90 dark:scale-0"
            />
            <Moon
                aria-hidden="true"
                className="absolute rotate-90 scale-0 motion-safe:transition-transform motion-safe:duration-300 dark:rotate-0 dark:scale-100"
            />
        </Button>
    );
}
