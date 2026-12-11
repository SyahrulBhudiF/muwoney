import type { ComponentProps, ReactNode } from 'react';
import { useStore } from '@tanstack/react-form';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { useFormContext } from '@/lib/form/context';
import { clearServerErrors, errorMessage } from '@/lib/form/errors';

type FormProps = {
    children: ReactNode;
    className?: string;
};

/** Renders the `<form>` element and submits through TanStack Form. */
function Form({ children, className }: FormProps) {
    const form = useFormContext();

    return (
        <form
            noValidate
            className={className}
            onSubmit={(event) => {
                event.preventDefault();
                event.stopPropagation();
                clearServerErrors(form);
                void form.handleSubmit();
            }}
        >
            {children}
        </form>
    );
}

type SubmitButtonProps = Omit<ComponentProps<typeof Button>, 'type'> & {
    pendingLabel?: string;
};

function SubmitButton({ children = 'Save', pendingLabel = 'Saving…', ...props }: SubmitButtonProps) {
    const form = useFormContext();
    const isSubmitting = useStore(form.store, (state) => state.isSubmitting);

    return (
        <Button {...props} type="submit" disabled={props.disabled || isSubmitting} aria-busy={isSubmitting}>
            {isSubmitting ? pendingLabel : children}
        </Button>
    );
}

/** Renders server errors that are not tied to a single field. */
function FormError({ className }: { className?: string }) {
    const form = useFormContext();
    const error = useStore(form.store, (state) => errorMessage(state.errorMap.onServer));

    if (!error) {
        return null;
    }

    return (
        <p role="alert" className={cn('text-sm text-destructive', className)}>
            {error}
        </p>
    );
}

export { Form, FormError, SubmitButton };
