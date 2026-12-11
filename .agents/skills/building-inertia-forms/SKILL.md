---
name: building-inertia-forms
description: Builds TanStack Form + Zod forms that submit through Inertia in this Laravel for Rust app, with shared field components, server validation errors, conditional fields, and dynamic arrays. Use when adding or changing a form, a feature schema, or an Inertia submission.
---

# Inertia Forms (TanStack Form + Zod)

Every form is a TanStack Form created with `useAppForm` from `@/components/form` and submitted with `useInertiaSubmit` from `@/lib/form/inertia`. Inertia stays the router: a submission is a normal `router.post`/`put`/`patch`/`delete` visit, so redirects, page props, and scroll behavior do not change. Inertia's `useForm` and `<Form>` are not used.

## Where things live

```
resources/js/
├── components/form/                   form UI kit
│   ├── fields.tsx                     TextField, TextareaField, SelectField, CheckboxField
│   ├── form.tsx                       Form, SubmitButton, FormError
│   └── index.ts                       useAppForm (createFormHook)
├── lib/form/                          form logic
│   ├── context.ts                     createFormHookContexts
│   ├── errors.ts                      error messages, server error mapping, clearing
│   └── inertia.ts                     useInertiaSubmit
└── pages/<Feature>/
    ├── Index.tsx
    ├── Create.tsx
    ├── Edit.tsx
    ├── schema.ts                      Zod schema + z.infer types
    └── components/<feature>-form.tsx  the form component
```

A feature is one folder under `pages/`: its route pages, schema, and components stay together. `resources/views/app.html` resolves `inertia::render("Transactions/Create")` to `resources/js/pages/Transactions/Create.tsx`, and `assert_inertia().component()` checks the same path, so the pages must live here. The page wires props to the feature's form component.

## Build a form

### 1. Schema

Put the schema in the feature folder's `schema.ts`, such as `pages/Transactions/schema.ts`. Infer every type from it.

```ts
import { z } from 'zod';

export const transactionSchema = z
    .object({
        title: z.string().trim().min(3, 'Use at least 3 characters.'),
        amount: z.string().trim().regex(/^\d+$/, 'Enter a whole number.'),
        category: z.enum(['needs', 'wants', 'future']),
        notes: z.string().max(200, 'Keep notes under 200 characters.'),
    })
    .refine((values) => values.category !== 'needs' || values.notes.trim().length > 0, {
        message: 'Notes are required for needs.',
        path: ['notes'],
    });

export type TransactionValues = z.infer<typeof transactionSchema>;
```

`refine` with `path` is how a cross-field rule lands its error on one field.

### 2. Form component

```tsx
import { useAppForm } from '@/components/form';
import { useInertiaSubmit } from '@/lib/form/inertia';

import { transactionSchema, type TransactionValues } from '../schema';

const categories = [
    { value: 'needs', label: 'Needs' },
    { value: 'wants', label: 'Wants' },
    { value: 'future', label: 'Future' },
] as const;

export function TransactionForm() {
    const submit = useInertiaSubmit<TransactionValues>({
        url: '/transactions',
        transform: (values) => ({ ...values, amount: Number(values.amount) }),
    });

    const form = useAppForm({
        defaultValues: {
            title: '',
            amount: '',
            category: 'needs',
            notes: '',
        } satisfies TransactionValues,
        validators: { onSubmit: transactionSchema },
        onSubmit: submit,
    });

    return (
        <form.AppForm>
            <form.Form className="grid gap-4">
                <form.FormError />

                <form.AppField name="title">
                    {(field) => <field.TextField label="Title" name="title" autoComplete="off" />}
                </form.AppField>

                <form.AppField name="amount">
                    {(field) => <field.TextField label="Amount" name="amount" inputMode="numeric" />}
                </form.AppField>

                <form.AppField name="category">
                    {(field) => <field.SelectField label="Category" name="category" options={categories} />}
                </form.AppField>

                <form.AppField name="notes">
                    {(field) => <field.TextareaField label="Notes" name="notes" />}
                </form.AppField>

                <form.SubmitButton>Save</form.SubmitButton>
            </form.Form>
        </form.AppForm>
    );
}
```

`useAppForm` adds `canSubmitWhenInvalid: true`, so every submit runs validation. Invalid input stops at `onSubmitInvalid`; valid input reaches `onSubmit`.

### 3. Page

```tsx
import { TransactionForm } from '@/pages/Transactions/components/transaction-form';

export default function Create() {
    return (
        <main className="p-8">
            <h1 className="mb-6 text-lg font-semibold">New transaction</h1>
            <TransactionForm />
        </main>
    );
}
```

The Rust handler renders it with `inertia::render("Transactions/Create", ())` and accepts a `Valid<StoreTransaction>`; a failed validation redirects back automatically.

## Field components

`TextField`, `TextareaField`, `SelectField`, and `CheckboxField` compose the shadcn primitives in `@/components/ui` (`Input`, `Label`, `Textarea`, `Checkbox`, `Select`), so the app keeps one visual system. They accept `label` and `description`, plus the control's props (`name`, `placeholder`, `autoComplete`, `inputMode`, `disabled`). Add a missing primitive with `npx shadcn@latest add <name>`; it lands in `components/ui`.

Each one:

- binds `value`, `onChange`, and `onBlur` to the field;
- shows the first error after the field is touched (a failed submit marks every field touched);
- sets `aria-invalid` and `aria-describedby` to the description and error ids;
- clears stale server errors when the value changes;
- exposes `data-dirty` for styling.

Add a new field type in `resources/js/components/form/fields.tsx` with `useFieldContext<T>()` from `@/lib/form/context`, `useVisibleError()`, and `clearServerErrors(form)`, then register it in `createFormHook` in `resources/js/components/form/index.ts`.

## Server validation

TanStack Form only keeps `isSubmitting` true while the `onSubmit` promise is pending, and Inertia's `router.post` returns nothing while reporting validation errors through callbacks. `useInertiaSubmit` is the one place that bridges the two: it returns a Promise that settles with the visit, writes each error from `onError` to the field's `onServer` error, and cancels the visit on unmount. Without it every form would repeat that wiring.

```tsx
const submit = useInertiaSubmit<TransactionValues>({
    url: '/transactions',
    method: 'post',
    transform: (values) => ({ ...values, amount: Number(values.amount) }),
    onSuccess: () => {
        // Runs after Inertia applies the redirect and new page props.
    },
});
```

- Laravel's `items.0.amount` becomes TanStack's `items[0].amount`.
- An error key with no matching mounted field becomes a form-level error, shown by `<form.FormError />`.
- `form.Form` clears server errors before the next validation, so a stale server error never blocks a resubmission.
- Options: `url` (a string), `method` (`post` by default), `transform`, `preserveScroll`, `preserveState`, `onSuccess`, `onError`, `onFinish`. Leave `preserveScroll` and `preserveState` unset unless the page needs different behavior; Inertia's defaults already preserve state for POST/PUT/PATCH.
- The visit is cancelled when the form unmounts.

The server remains the authority. Client rules should mirror the server's rules, not replace them.

## Conditional fields

Read the value with `form.Subscribe`; do not mirror it in `useState`.

```tsx
<form.Subscribe selector={(state) => state.values.category}>
    {(category) =>
        category === 'needs' ? (
            <form.AppField name="notes">
                {(field) => <field.TextField label="Why is this a need?" name="notes" />}
            </form.AppField>
        ) : null
    }
</form.Subscribe>
```

Keep the field in `defaultValues` and validate it only when it applies, as the `refine` above does.

## Dynamic arrays

```tsx
<form.AppField name="items" mode="array">
    {(items) => (
        <div className="grid gap-2">
            {items.state.value.map((_, index) => (
                <div key={index} className="flex items-end gap-2">
                    <form.AppField name={`items[${index}].label`}>
                        {(field) => <field.TextField label={`Item ${index + 1}`} name={`items[${index}].label`} />}
                    </form.AppField>
                    <Button type="button" variant="outline" onClick={() => items.removeValue(index)}>
                        Remove
                    </Button>
                </div>
            ))}
            <Button type="button" variant="outline" onClick={() => items.pushValue({ label: '' })}>
                Add item
            </Button>
        </div>
    )}
</form.AppField>
```

The array field's schema is a `z.array(...)`; server errors for `items.0.label` reach the matching row.

## Async validation

Use a field validator when only the client can check quickly, such as a name that must not exist yet. The schema still validates the shape on submit.

```tsx
<form.AppField
    name="title"
    validators={{
        onChangeAsync: async ({ value }) => {
            const taken = await isTitleTaken(value);

            return taken ? 'That title is already taken.' : undefined;
        },
        onChangeAsyncDebounceMs: 300,
    }}
>
    {(field) => <field.TextField label="Title" name="title" />}
</form.AppField>
```

## Edit forms

Pass the record as `defaultValues` and build the URL from the values.

```tsx
const submit = useInertiaSubmit<TransactionValues>({
    method: 'put',
    url: `/transactions/${transaction.id}`,
    transform: (values) => ({ ...values, amount: Number(values.amount) }),
});

const form = useAppForm({
    defaultValues: { ...transaction, amount: String(transaction.amount) } satisfies TransactionValues,
    validators: { onSubmit: transactionSchema },
    onSubmit: submit,
});
```

## Rules

- Keep schemas in the feature's `schema.ts` and types inferred from them; do not hand-write a parallel values type.
- Do not add `useState` for values, errors, touched, dirty, or submitting. The form and field APIs already hold them.
- Do not call `fetch`, `axios`, or `router` directly from a form component; submit through `useInertiaSubmit` and `form.Form`.
- Do not add TanStack Start or `@tanstack/react-form-start`. Start replaces Inertia with its own router and server functions; this app keeps Inertia for routing and redirects.
- Keep server-only rules on the server. The client schema is for fast feedback.
- Give every control a `name` and, where useful, `autoComplete`; the field components handle labels and error wiring.

## Verification

```sh
npm run types:check
npm run check
npm run build
```

Exercise three paths in the browser: submit empty to see client errors, submit a value the server rejects to see field errors, then submit a valid value and confirm the redirect and flash message.
