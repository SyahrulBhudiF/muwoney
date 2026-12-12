import { Moon, Sun } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useThemeStore } from '@/stores/theme';

export function ThemeToggle() {
    const dark = useThemeStore((state) => state.dark);
    const toggleTheme = useThemeStore((state) => state.toggleTheme);

    return (
        <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Dark mode"
            aria-pressed={dark}
            className="relative shrink-0 rounded-lg motion-reduce:transition-none"
            onClick={toggleTheme}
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
