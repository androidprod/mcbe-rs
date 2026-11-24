export function useVariant(variants: Record<string, string>) {
  return {
    classVariants: 'default' in variants ? variants['default'] : 'default',
    variant: Object.keys(variants)[0],
  }
}

export function formatMoney(amount: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}
