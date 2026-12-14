import { type CSSProperties, type ReactNode } from 'react';

import { AppSidebar } from '@/components/app-sidebar';
import { ThemeToggle } from '@/components/theme-toggle';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';

export function AppLayout({ children, sidebarFilters }: { children: ReactNode; sidebarFilters?: ReactNode }) {
    return (
        <SidebarProvider style={{ '--sidebar-width': '232px' } as CSSProperties}>
            <AppSidebar filters={sidebarFilters} />
            <SidebarInset className="relative min-w-0 px-5 py-6 sm:px-8 md:py-8">
                <div className="absolute top-6 right-5 sm:right-8 md:top-8">
                    <ThemeToggle />
                </div>
                <div className="flex items-start gap-2.5">
                    <SidebarTrigger className="mt-0.5 size-8 rounded-lg max-sm:absolute max-sm:top-6 max-sm:left-5" />
                    {children}
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}
