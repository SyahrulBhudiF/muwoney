import type { AnyFormApi } from '@tanstack/react-form';

/**
 * TanStack Form keeps validator errors as `unknown`: Zod issues arrive as
 * `{ message }` objects, while field validators usually return plain strings.
 * Field components render the first error that has a message.
 */
export function errorMessage(error: unknown): string | undefined {
    if (typeof error === 'string') {
        return error.length > 0 ? error : undefined;
    }

    if (error !== null && typeof error === 'object' && 'message' in error) {
        const message = (error as { message?: unknown }).message;

        return typeof message === 'string' && message.length > 0 ? message : undefined;
    }

    return undefined;
}

export function firstError(errors: readonly unknown[]): string | undefined {
    for (const error of errors) {
        const message = errorMessage(error);

        if (message) {
            return message;
        }
    }

    return undefined;
}

/**
 * Laravel reports nested errors with dot notation (`items.0.amount`), while
 * TanStack Form addresses array entries with brackets (`items[0].amount`).
 */
export function fieldPath(key: string): string {
    return key.replace(/\.(\d+)(?=\.|$)/g, '[$1]');
}

/**
 * Server errors are stale as soon as the user submits again. TanStack Form
 * counts them as invalid fields, so they must be cleared before validation
 * runs, otherwise they would block the next submission.
 */
export function clearServerErrors(form: AnyFormApi) {
    for (const name of Object.keys(form.state.fieldMeta)) {
        if (!form.state.fieldMeta[name]?.errorMap?.onServer) {
            continue;
        }

        form.setFieldMeta(name as never, (meta) => ({
            ...meta,
            errorMap: { ...meta.errorMap, onServer: undefined },
        }));
    }

    if (form.state.errorMap.onServer) {
        form.setErrorMap({ onServer: undefined });
    }
}
