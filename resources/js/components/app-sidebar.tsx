import { Link } from '@inertiajs/react';
import { CalendarClock, Grid2X2, LayoutGrid, Repeat2, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '@/components/ui/sidebar';

const upcomingPages = [
    { label: 'Allocations', icon: LayoutGrid },
    { label: 'Recurring', icon: Repeat2 },
    { label: 'Periods', icon: CalendarClock },
];

const filters = [
    { label: 'Income', color: 'bg-[#a7cf9f] dark:bg-[#476a45]' },
    { label: 'Needs', color: 'bg-needs' },
    { label: 'Wants', color: 'bg-wants' },
    { label: 'Future', color: 'bg-future' },
];

export function AppSidebar() {
    const { setOpenMobile } = useSidebar();

    return (
        <Sidebar>
            <SidebarHeader className="flex-row items-center gap-2.5 px-[22px] pt-6">
                <span className="flex size-9 items-center justify-center rounded-lg bg-sidebar-primary text-[25px] font-bold text-sidebar-primary-foreground">
                    m
                </span>
                <span className="text-[23px] font-bold tracking-tight">muwoney</span>
                <Button
                    variant="ghost"
                    size="icon"
                    className="ml-auto md:hidden"
                    onClick={() => setOpenMobile(false)}
                    aria-label="Close sidebar"
                >
                    <X />
                </Button>
            </SidebarHeader>

            <SidebarContent className="gap-0">
                <nav aria-label="Workspace" className="mt-9 px-3">
                    <p className="px-3 text-[11px] font-medium text-muted-foreground">WORKSPACE</p>
                    <SidebarMenu className="mt-2.5 gap-1">
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                render={<Link href="/" aria-current="page" />}
                                isActive
                                className="h-10 gap-3 rounded-lg px-3 font-semibold"
                            >
                                <Grid2X2 className="text-muted-foreground" aria-hidden="true" />
                                <span>My money</span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                        {upcomingPages.map(({ label, icon: Icon }) => (
                            <SidebarMenuItem
                                key={label}
                                className="flex h-10 items-center gap-3 px-3 text-sm font-medium"
                            >
                                <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
                                {label}
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </nav>

                <section aria-label="Quick filters" className="mx-6 mt-6 border-t border-sidebar-border pt-5">
                    <p className="text-[11px] font-medium text-muted-foreground">QUICK FILTERS</p>
                    <ul className="mt-2 flex flex-col gap-0.5">
                        {filters.map(({ label, color }) => (
                            <li key={label} className="flex h-8 items-center gap-3 text-sm">
                                <span className={`size-4 rounded-sm ${color}`} aria-hidden="true" />
                                {label}
                            </li>
                        ))}
                    </ul>
                </section>
            </SidebarContent>

            <SidebarFooter className="items-start gap-4 px-6 pt-10 pb-6">
                <span className="text-sm font-medium text-muted-foreground">Settings</span>
                <Button disabled className="h-10 rounded-lg px-3 text-sm">
                    + New transaction
                </Button>
                <span className="text-xs text-muted-foreground">Personal workspace</span>
            </SidebarFooter>
        </Sidebar>
    );
}
