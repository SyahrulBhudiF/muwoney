/** Format an amount in major currency units using an explicit currency and locale. */
export function formatCurrency(amount: number, currency: string, locale: string): string {
    return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);
}

export function formatAmount(amount: number, signed = false): string {
    return new Intl.NumberFormat('id-ID', {
        maximumFractionDigits: 0,
        signDisplay: signed ? 'exceptZero' : 'auto',
    }).format(amount);
}
