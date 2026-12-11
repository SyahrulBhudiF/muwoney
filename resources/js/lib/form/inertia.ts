import { useEffect, useRef } from 'react';
import type { Page, VisitOptions } from '@inertiajs/core';
import { router } from '@inertiajs/react';
import type { AnyFormApi } from '@tanstack/react-form';

import { fieldPath } from './errors';

export type InertiaSubmitOptions<TValues> = {
    /** Where the request goes, such as `/transactions` or `/transactions/12`. */
    url: string;
    method?: 'post' | 'put' | 'patch' | 'delete';
    /** Reshape the values before they are sent, such as turning an amount string into a number. */
    transform?: (values: TValues) => Record<string, unknown>;
    preserveScroll?: boolean;
    preserveState?: boolean;
    onSuccess?: (page: Page) => void;
    onError?: (errors: Record<string, string>) => void;
    onFinish?: () => void;
};

type SubmitProps<TValues> = {
    value: TValues;
    formApi: AnyFormApi;
};

/**
 * Adapts TanStack Form's `onSubmit` to an Inertia visit. TanStack keeps
 * `isSubmitting` true while the returned promise is pending, and Inertia
 * reports validation errors through callbacks, so this is the one place that
 * connects the two: it writes each server error to the matching field's
 * `onServer` error and cancels the visit when the form unmounts.
 */
export function useInertiaSubmit<TValues>(options: InertiaSubmitOptions<TValues>) {
    const cancelRef = useRef<(() => void) | null>(null);

    const submit = ({ value, formApi }: SubmitProps<TValues>) => {
        const { url, method = 'post', transform } = options;
        const data = transform ? transform(value) : (value as Record<string, unknown>);

        return new Promise<void>((resolve) => {
            let settled = false;

            const finish = () => {
                if (settled) {
                    return;
                }

                settled = true;
                cancelRef.current = null;
                options.onFinish?.();
                resolve();
            };

            const visitOptions: VisitOptions = {
                onCancelToken: (token) => {
                    cancelRef.current = () => token.cancel();
                },
                onCancel: finish,
                onError: (errors) => {
                    const serverErrors = errors as Record<string, string>;

                    applyServerErrors(formApi, serverErrors);
                    options.onError?.(serverErrors);
                },
                onSuccess: (page) => {
                    options.onSuccess?.(page);
                },
                onFinish: finish,
            };

            // Only override Inertia's defaults when the caller asks for it.
            // Passing `undefined` would replace POST's `preserveState: true`.
            if (options.preserveScroll !== undefined) {
                visitOptions.preserveScroll = options.preserveScroll;
            }

            if (options.preserveState !== undefined) {
                visitOptions.preserveState = options.preserveState;
            }

            if (method === 'delete') {
                router.delete(url, visitOptions);
            } else {
                router[method](url, data as never, visitOptions);
            }
        });
    };

    useEffect(() => () => cancelRef.current?.(), []);

    return submit;
}

function applyServerErrors(formApi: AnyFormApi, errors: Record<string, string>) {
    for (const [key, message] of Object.entries(errors)) {
        const name = fieldPath(key);

        // Errors for fields that are not mounted, such as a general error key,
        // have nowhere to render as a field error, so show them on the form.
        if (formApi.getFieldMeta(name as never)) {
            formApi.setFieldMeta(name as never, (meta) => ({
                ...meta,
                errorMap: { ...meta.errorMap, onServer: message },
            }));
        } else {
            formApi.setErrorMap({ onServer: message });
        }
    }
}
