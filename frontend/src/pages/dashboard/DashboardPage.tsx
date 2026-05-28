import { useEffect, useState } from 'react'
import { BookOpen, Users, BookMarked, AlertTriangle, Loader2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { reportService } from '@/services/reportService'
import { StatCard } from '@/components/ui/StatCard'
import { BarChart } from '@/components/ui/BarChart'
import { PageHeader } from '@/components/ui/PageHeader'
import type { DashboardData } from '@/types/report'

const easeOut = [0.16, 1, 0.3, 1] as const

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
}

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: easeOut } },
}

export function DashboardPage() {
  const [data,    setData]    = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState<string | null>(null)

  useEffect(() => {
    reportService.dashboard()
      .then(setData)
      .catch(() => setError('Não foi possível carregar o dashboard.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="p-8" data-testid="dashboard-page">
      <PageHeader badge="Painel" title="Dashboard" />

      {loading && (
        <div className="flex items-center justify-center py-24" data-testid="loading-state">
          <Loader2 className="animate-spin text-accent/50" size={28} />
        </div>
      )}

      {error && !loading && (
        <div className="text-center py-24" data-testid="error-state" role="alert">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-red-50 mb-3">
            <AlertTriangle size={20} className="text-red-500" />
          </div>
          <p className="text-sm text-muted-foreground">{error}</p>
        </div>
      )}

      {data && !loading && (
        <div className="space-y-6" data-testid="dashboard-content">
          {/* Stat cards */}
          <motion.div
            className="grid grid-cols-2 xl:grid-cols-4 gap-4"
            variants={stagger}
            initial="hidden"
            animate="visible"
            data-testid="stats-grid"
          >
            <motion.div variants={fadeInUp}>
              <StatCard
                title="Exemplares no acervo"
                value={data.cards.total_books_quantity}
                icon={BookOpen}
                color="blue"
              />
            </motion.div>
            <motion.div variants={fadeInUp}>
              <StatCard
                title="Leitores cadastrados"
                value={data.cards.total_readers}
                icon={Users}
                color="green"
              />
            </motion.div>
            <motion.div variants={fadeInUp}>
              <StatCard
                title="Empréstimos ativos"
                value={data.cards.active_loans}
                icon={BookMarked}
                color="amber"
              />
            </motion.div>
            <motion.div variants={fadeInUp}>
              <StatCard
                title="Em atraso"
                value={data.cards.overdue_loans}
                icon={AlertTriangle}
                color="red"
                subtitle={data.cards.overdue_loans > 0 ? 'Requer atenção' : 'Tudo em dia'}
              />
            </motion.div>
          </motion.div>

          {/* Chart */}
          <BarChart
            title="Empréstimos por mês (últimos 6 meses)"
            data={data.loans_by_month.map(d => ({ label: d.month, value: d.count }))}
          />

          {/* Rankings */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {/* Top books */}
            <div className="bg-card rounded-2xl border border-border p-5 shadow-md" data-testid="top-books">
              <div className="flex items-center gap-2 mb-4">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <h3 className="text-sm font-semibold text-foreground">Top 5 livros mais emprestados</h3>
              </div>
              {data.top_books.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">Sem dados.</p>
              ) : (
                <table className="w-full text-sm" aria-label="Top livros mais emprestados">
                  <thead>
                    <tr className="border-b border-border">
                      <th scope="col" className="text-left pb-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">#</th>
                      <th scope="col" className="text-left pb-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Livro</th>
                      <th scope="col" className="text-right pb-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.top_books.map((b, i) => (
                      <tr key={b.id} className="border-b border-border/50 last:border-0" data-testid={`top-book-row-${i}`}>
                        <td className="py-2.5 text-muted-foreground font-mono text-xs w-6">{i + 1}</td>
                        <td className="py-2.5">
                          <p className="font-medium text-foreground truncate max-w-[160px]">{b.title}</p>
                          <p className="text-xs text-muted-foreground">{b.author}</p>
                        </td>
                        <td className="py-2.5 text-right">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-accent/10 text-accent text-xs font-semibold border border-accent/15">
                            {b.loans_count}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Overdue readers */}
            <div className="bg-card rounded-2xl border border-border p-5 shadow-md" data-testid="overdue-readers">
              <div className="flex items-center gap-2 mb-4">
                <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                <h3 className="text-sm font-semibold text-foreground">Leitores com empréstimos em atraso</h3>
              </div>
              {data.overdue_readers.length === 0 ? (
                <div className="flex flex-col items-center py-6 text-center">
                  <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-50 mb-2">
                    <BookOpen size={18} className="text-emerald-600" />
                  </div>
                  <p className="text-sm text-muted-foreground">Nenhum empréstimo em atraso.</p>
                </div>
              ) : (
                <table className="w-full text-sm" aria-label="Leitores com empréstimos em atraso">
                  <thead>
                    <tr className="border-b border-border">
                      <th scope="col" className="text-left pb-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Leitor</th>
                      <th scope="col" className="text-left pb-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Livro</th>
                      <th scope="col" className="text-right pb-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Atraso</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.overdue_readers.map(r => (
                      <tr key={r.loan_id} className="border-b border-border/50 last:border-0" data-testid={`overdue-row-${r.loan_id}`}>
                        <td className="py-2.5">
                          <p className="font-medium text-foreground truncate max-w-[130px]">{r.reader_name}</p>
                          <p className="text-xs text-muted-foreground truncate max-w-[130px]">{r.reader_email}</p>
                        </td>
                        <td className="py-2.5 text-muted-foreground truncate max-w-[120px] text-xs">{r.book_title}</td>
                        <td className="py-2.5 text-right">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-red-50 text-red-700 text-xs font-semibold border border-red-100">
                            {r.days_overdue}d
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
