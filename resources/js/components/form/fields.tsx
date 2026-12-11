import { useId, type ComponentProps, type ReactNode } from 'react';
import { useSelector } from '@tanstack/react-form';

import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useFieldContext, useFormContext } from '@/lib/form/context';
import { clearServerErrors, firstError } from '@/lib/form/errors';
import { cn } from '@/lib/utils';

/**
 * Shows a field's error once it has been blurred. TanStack Form marks every
 * field as touched on submit, so errors also appear after a failed submit.
 * `useSelector` keeps the subscription on this field's store, not the form's.
 */
function useVisibleError(): string | undefined {
    const field = useFieldContext<unknown>();

    return useSelector(field.store, (state) => (state.meta.isTouched ? firstError(state.meta.errors) : undefined));
}

function describedBy(id: string, description: string | undefined, error: string | undefined): string | undefined {
    const ids: string[] = [];

    if (description) {
        ids.push(`${id}-description`);
    }

    if (error) {
        ids.push(`${id}-error`);
    }

    return ids.length > 0 ? ids.join(' ') : undefined;
}

type FieldLayoutProps = {
    id: string;
    label: string;
    description?: string;
    error?: string;
    dirty?: boolean;
    className?: string;
    children: ReactNode;
};

function FieldLayout({ id, label, description, error, dirty, className, children }: FieldLayoutProps) {
    return (
        <div className={cn('grid gap-1.5', className)} data-dirty={dirty ? 'true' : undefined}>
            <Label htmlFor={id}>{label}</Label>
            {children}
            {description && (
                <p id={`${id}-description`} className="text-xs text-muted-foreground">
                    {description}
                </p>
            )}
            {error && (
                <p id={`${id}-error`} role="alert" className="text-xs text-destructive">
                    {error}
                </p>
            )}
        </div>
    );
}

type TextFieldProps = Omit<ComponentProps<'input'>, 'id' | 'value' | 'onChange' | 'onBlur'> & {
    label: string;
    description?: string;
};

function TextField({ label, description, className, ...inputProps }: TextFieldProps) {
    const field = useFieldContext<string>();
    const form = useFormContext();
    const id = useId();
    const error = useVisibleError();

    return (
        <FieldLayout
            id={id}
            label={label}
            description={description}
            error={error}
            dirty={field.state.meta.isDirty}
            className={className}
        >
            <Input
                id={id}
                value={field.state.value}
                onChange={(event) => {
                    field.handleChange(event.target.value);
                    clearServerErrors(form);
                }}
                onBlur={field.handleBlur}
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy(id, description, error)}
                {...inputProps}
            />
        </FieldLayout>
    );
}

type TextareaFieldProps = Omit<ComponentProps<'textarea'>, 'id' | 'value' | 'onChange' | 'onBlur'> & {
    label: string;
    description?: string;
};

function TextareaField({ label, description, className, ...textareaProps }: TextareaFieldProps) {
    const field = useFieldContext<string>();
    const form = useFormContext();
    const id = useId();
    const error = useVisibleError();

    return (
        <FieldLayout
            id={id}
            label={label}
            description={description}
            error={error}
            dirty={field.state.meta.isDirty}
            className={className}
        >
            <Textarea
                id={id}
                value={field.state.value}
                onChange={(event) => {
                    field.handleChange(event.target.value);
                    clearServerErrors(form);
                }}
                onBlur={field.handleBlur}
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy(id, description, error)}
                {...textareaProps}
            />
        </FieldLayout>
    );
}

type SelectFieldProps<T extends string> = {
    label: string;
    description?: string;
    options: readonly { value: T; label: string }[];
    placeholder?: string;
    name?: string;
    disabled?: boolean;
    className?: string;
};

function SelectField<T extends string>({
    label,
    description,
    options,
    placeholder,
    name,
    disabled,
    className,
}: SelectFieldProps<T>) {
    const field = useFieldContext<T>();
    const form = useFormContext();
    const id = useId();
    const error = useVisibleError();

    return (
        <FieldLayout
            id={id}
            label={label}
            description={description}
            error={error}
            dirty={field.state.meta.isDirty}
            className={className}
        >
            <Select
                name={name}
                value={field.state.value}
                disabled={disabled}
                onValueChange={(value) => {
                    field.handleChange(value as T);
                    clearServerErrors(form);
                }}
            >
                <SelectTrigger
                    id={id}
                    onBlur={field.handleBlur}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={describedBy(id, description, error)}
                    className="w-full"
                >
                    <SelectValue>
                        {(value: T | null) => options.find((option) => option.value === value)?.label ?? placeholder}
                    </SelectValue>
                </SelectTrigger>
                <SelectContent>
                    {options.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                            {option.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </FieldLayout>
    );
}

type CheckboxFieldProps = {
    label: string;
    description?: string;
    name?: string;
    disabled?: boolean;
    className?: string;
};

function CheckboxField({ label, description, name, disabled, className }: CheckboxFieldProps) {
    const field = useFieldContext<boolean>();
    const form = useFormContext();
    const id = useId();
    const error = useVisibleError();

    return (
        <div className={cn('grid gap-1.5', className)} data-dirty={field.state.meta.isDirty ? 'true' : undefined}>
            <div className="flex items-center gap-2">
                <Checkbox
                    id={id}
                    name={name}
                    disabled={disabled}
                    checked={field.state.value}
                    onCheckedChange={(checked) => {
                        field.handleChange(checked);
                        clearServerErrors(form);
                    }}
                    onBlur={field.handleBlur}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={describedBy(id, description, error)}
                />
                <Label htmlFor={id}>{label}</Label>
            </div>
            {description && (
                <p id={`${id}-description`} className="text-xs text-muted-foreground">
                    {description}
                </p>
            )}
            {error && (
                <p id={`${id}-error`} role="alert" className="text-xs text-destructive">
                    {error}
                </p>
            )}
        </div>
    );
}

export { CheckboxField, SelectField, TextField, TextareaField };
