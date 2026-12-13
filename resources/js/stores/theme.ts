import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type ThemeStore = {
    dark: boolean;
    toggleTheme: () => void;
};

export const useThemeStore = create<ThemeStore>()(
    persist(
        (set, get) => ({
            dark: false,
            toggleTheme: () => {
                const dark = !get().dark;
                document.documentElement.classList.toggle('dark', dark);
                try {
                    set({ dark });
                } catch {
                    // The theme still works for this visit if storage is unavailable.
                }
            },
        }),
        {
            name: 'muwoney-theme',
            partialize: ({ dark }) => ({ dark }),
            merge: (persisted, current) => ({
                ...current,
                dark:
                    typeof persisted === 'object' &&
                    persisted !== null &&
                    'dark' in persisted &&
                    typeof persisted.dark === 'boolean'
                        ? persisted.dark
                        : typeof document !== 'undefined' && document.documentElement.classList.contains('dark'),
            }),
        },
    ),
);

if (
    typeof document !== 'undefined' &&
    useThemeStore.getState().dark !== document.documentElement.classList.contains('dark')
) {
    try {
        useThemeStore.setState({ dark: document.documentElement.classList.contains('dark') });
    } catch {
        // The state remains available even when storage fails.
    }
}
