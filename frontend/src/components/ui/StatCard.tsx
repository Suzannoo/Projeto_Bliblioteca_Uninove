import type { LucideIcon } from 'lucide-react'

interface Props {
  title: string
  value: number | string
  icon: LucideIcon
  color: 'blue' | 'green' | 'amber' | 'red'
  subtitle?: string
}

const valueColors = {
  blue:  'text-accent',
  green: 'text-emerald-600',
  amber: 'text-amber-600',
  red:   'text-red-600',
}

export function StatCard({ title, value, icon: Icon, color, subtitle }: Props) {
  return (
    <div
      className="group bg-card rounded-2xl border border-border p-5 flex items-center gap-4 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-default overflow-hidden relative"
      data-testid="stat-card"
    >
      {/* hover gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-accent/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent to-accent-secondary flex items-center justify-center flex-shrink-0 shadow-accent relative">
        <Icon size={20} className="text-white" aria-hidden="true" />
      </div>

      <div className="relative">
        <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">{title}</p>
        <p
          className={`text-2xl font-bold mt-0.5 ${valueColors[color]}`}
          data-testid="stat-value"
        >
          {value}
        </p>
        {subtitle && (
          <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
        )}
      </div>
    </div>
  )
}
