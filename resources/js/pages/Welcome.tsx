import { Head } from '@inertiajs/react';

import { AppLayout } from '@/layouts/app-layout';

export default function Welcome() {
    return (
        <AppLayout>
            <Head title="My money" />
            <div className="min-w-0 flex-1">
                <header className="border-b border-border pb-5">
                    <h1 className="text-3xl font-bold tracking-tight">My money</h1>
                    <p className="mt-1 text-[13px] text-muted-foreground">Your personal workspace</p>
                </header>
                <div className="py-10 text-sm text-muted-foreground">Your planner will appear here.</div>
            </div>
        </AppLayout>
    );
}
