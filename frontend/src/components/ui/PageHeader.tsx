import type { ReactNode } from 'react'

interface PageHeaderProps {
  badge: string
  title: string
  actions?: ReactNode
}

export function PageHeader({ badge, title, actions }: PageHeaderProps) {
  return (
    <div className="mb-8">
      <div className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/5 px-4 py-1.5 mb-3">
        <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse-dot" />
        <span className="font-mono text-xs uppercase tracking-[0.15em] text-accent">{badge}</span>
      </div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl text-foreground tracking-tight">{title}</h1>
        {actions && (
          <div className="flex items-center gap-3">{actions}</div>
        )}
      </div>
    </div>
  )
}
