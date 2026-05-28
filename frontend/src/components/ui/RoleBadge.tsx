import type { UserRole } from '@/types/user'

const config: Record<UserRole, { label: string; className: string }> = {
  admin:         { label: 'Admin',         className: 'bg-accent/10 text-accent border border-accent/20' },
  bibliotecario: { label: 'Bibliotecário', className: 'bg-violet-50 text-violet-700 border border-violet-100' },
  leitor:        { label: 'Leitor',        className: 'bg-muted text-muted-foreground border border-border' },
}

export function RoleBadge({ role }: { role: UserRole }) {
  const { label, className } = config[role]
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-medium ${className}`}>
      {label}
    </span>
  )
}
