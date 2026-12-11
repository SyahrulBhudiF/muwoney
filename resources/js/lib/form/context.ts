import { createFormHookContexts } from '@tanstack/react-form';

/**
 * Shared contexts that connect the field components in `fields.tsx` and the
 * form components in `components.tsx` to the form created by `useAppForm`.
 */
export const { fieldContext, formContext, useFieldContext, useFormContext } = createFormHookContexts();
