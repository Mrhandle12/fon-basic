const currencyFormatter = new Intl.NumberFormat('tr-TR', {
  style: 'currency',
  currency: 'TRY',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const compactFormatter = new Intl.NumberFormat('tr-TR', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

const integerFormatter = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 });

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

export function formatFundPrice(value: number): string {
  return `${value.toLocaleString('tr-TR', {
    minimumFractionDigits: 4,
    maximumFractionDigits: 6,
  })} ₺`;
}

export function formatReturn(value: number): string {
  const prefix = value > 0 ? '+' : '';
  return `${prefix}${value.toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}%`;
}

export function formatCompact(value: number): string {
  return compactFormatter.format(value);
}

export function formatInteger(value: number): string {
  return integerFormatter.format(value);
}

export function returnTone(value: number): 'positive' | 'negative' | 'muted' {
  return value > 0 ? 'positive' : value < 0 ? 'negative' : 'muted';
}

export function formatClock(timestamp: number): string {
  return new Intl.DateTimeFormat('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(timestamp);
}
