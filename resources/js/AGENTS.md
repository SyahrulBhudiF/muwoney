# Frontend (Inertia v3 + React + TanStack Form)

This file covers `resources/js`. Load the `building-inertia-forms` skill before adding or changing a form.

## Layout

- `components/ui/` — shadcn primitives (`Input`, `Label`, `Textarea`, `Checkbox`, `Select`, `Button`, `Card`). Add new ones with `npx shadcn@latest add <name>`.
- `components/form/` — the form UI kit: field components that compose those primitives, the form-level components, and `useAppForm`.
- `lib/form/` — form logic: the shared contexts, error helpers, and the Inertia submit adapter. Change these here, not inside a feature.
- `pages/<Feature>/` — everything for one feature: `Index.tsx`, `Create.tsx`, `Edit.tsx`, `schema.ts`, and `components/` such as `<feature>-form.tsx`. The server resolves `inertia::render("Transactions/Create")` to `resources/js/pages/Transactions/Create.tsx`, and `assert_inertia().component()` checks the same path.
- `pages/Error.tsx`, `pages/Welcome.tsx` — framework pages.

## UI components

Use the shadcn primitives in `components/ui/` for every control: `Input`, `Label`, `Textarea`, `Checkbox`, `Select`, `Button`, `Card`. Do not hand-style raw `<input>`, `<select>`, or `<button>` elements. When a primitive is missing, add it with `npx shadcn@latest add <name>` so it lands in `components/ui`, then use it.

## Forms

Every form uses TanStack Form through `useAppForm` from `@/components/form` and submits through `useInertiaSubmit` from `@/lib/form/inertia`. Inertia's `useForm` and `<Form>` are not used.

- Colocate the Zod schema in the feature folder's `schema.ts` and infer the values type with `z.infer`. The schema validates on submit; the server validates again and is authoritative.
- Create the form with `useAppForm({ defaultValues, validators: { onSubmit: schema }, onSubmit })`, where `onSubmit` comes from `useInertiaSubmit`.
- Render `<form.AppForm><form.Form>…</form.Form></form.AppForm>` and submit with `<form.SubmitButton>`. `form.Form` clears stale server errors before validation and sends an Inertia visit, so redirects, page props, and scroll behavior stay native.
- Render each field with `<form.AppField name="…">{(field) => <field.TextField label="…" name="…" />}</form.AppField>`. The field components bind value, change, blur, errors, touched and dirty state, `aria-invalid`, and `aria-describedby`.
- Pass `name` and `autoComplete` to inputs so browsers can autofill.
- Server errors land on the matching field automatically; keys such as `items.0.amount` map to `items[0].amount`. Show errors that belong to no field with `<form.FormError />`.
- Read values that change the layout, such as a field that only shows for one category, with `form.Subscribe` or `useStore(form.store, selector)`. Never copy form values into `useState`.
- Arrays: give the array field `mode="array"` and render each row with `form.AppField`, passing the row's name as a template string such as `items[0].label`. Use `pushValue` and `removeValue`.
- Async validation: pass `validators={{ onChangeAsync, onChangeAsyncDebounceMs }}` to `form.AppField`.
- Cross-field rules: add `.refine(…, { path: ['field'] })` to the schema so the error lands on a field.
- Edit forms: pass the record's current values as `defaultValues` and build the URL as a string, such as `/transactions/${id}`.

## Verification

```sh
npm run types:check   # TypeScript
npm run check         # format, lint, types
npm run build         # production assets
```

Exercise each form path: submit empty to see client errors, submit a value the server rejects to see field errors, then submit a valid value and confirm the redirect and flash message.
