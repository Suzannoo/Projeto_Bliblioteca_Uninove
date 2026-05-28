import type { LoanStatus } from '@/types/loan'

const config: Record<LoanStatus, { label: string; className: string }> = {
  active:   { label: 'Ativo',     className: 'bg-emerald-50 text-emerald-700 border border-emerald-100' },
  overdue:  { label: 'Em atraso', className: 'bg-red-50 text-red-700 border border-red-100' },
  returned: { label: 'Devolvido', className: 'bg-muted text-muted-foreground border border-border' },
}

export function LoanStatusBadge({ status }: { status: LoanStatus }) {
  const { label, className } = config[status]
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-medium ${className}`}
      data-testid="loan-status-badge"
    >
      {label}
    </span>
  )
}
