/** Format an amount in major currency units using an explicit currency and locale. */
export function formatCurrency(amount: number, currency: string, locale: string): string {
    return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);
}
