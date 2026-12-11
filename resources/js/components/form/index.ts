import { createFormHook } from '@tanstack/react-form';

import { Form, FormError, SubmitButton } from './form';
import { fieldContext, formContext } from '@/lib/form/context';
import { CheckboxField, SelectField, TextField, TextareaField } from './fields';

const { useAppForm: useTanStackAppForm } = createFormHook({
    fieldContext,
    formContext,
    fieldComponents: {
        TextField,
        TextareaField,
        SelectField,
        CheckboxField,
    },
    formComponents: {
        Form,
        SubmitButton,
        FormError,
    },
});

/**
 * The application's form hook. Pages call `useAppForm` and get typed field
 * components (`form.AppField`) and form components (`form.Form`,
 * `form.SubmitButton`, `form.FormError`) bound to the same form instance.
 *
 * `canSubmitWhenInvalid` lets every submit run validation instead of being
 * blocked by TanStack's cached submit state, so the first submit after typing
 * always goes through and invalid input still stops at `onSubmitInvalid`.
 */
const useAppForm = ((options: Record<string, unknown>) =>
    useTanStackAppForm({ canSubmitWhenInvalid: true, ...options } as never)) as typeof useTanStackAppForm;

export { useAppForm };
