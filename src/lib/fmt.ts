export function fmt(value: number, compact = false): string {
  if (compact && Math.abs(value) >= 1000) {
    return `R$\u00a0${(Math.abs(value) / 1000).toFixed(1).replace('.', ',')}K`
  }
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
}

export function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
}

export function fmtMonth(ref: string): string {
  const [y, m] = ref.split('-')
  return new Date(Number(y), Number(m) - 1, 1)
    .toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
}
