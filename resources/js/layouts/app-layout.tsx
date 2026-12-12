import { type CSSProperties, type ReactNode } from 'react';

import { AppSidebar } from '@/components/app-sidebar';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';

export function AppLayout({ children }: { children: ReactNode }) {
    return (
        <SidebarProvider style={{ '--sidebar-width': '232px' } as CSSProperties}>
            <AppSidebar />
            <SidebarInset className="min-w-0 px-5 py-6 sm:px-8 md:py-8">
                <div className="flex items-start gap-2.5">
                    <SidebarTrigger className="mt-0.5 size-8 rounded-lg" />
                    {children}
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}
