import { useCallback, useEffect, useState } from 'react'
import { Plus, Loader2, BookMarked, RotateCcw, Download } from 'lucide-react'
import { loanService } from '@/services/loanService'
import { LoanStatusBadge } from '@/components/ui/LoanStatusBadge'
import { PageHeader } from '@/components/ui/PageHeader'
import { LoanFormModal } from './LoanFormModal'
import type { BookLoan, LoanStatus } from '@/types/loan'

const STATUS_FILTERS: { value: LoanStatus | ''; label: string }[] = [
  { value: '',         label: 'Todos' },
  { value: 'active',   label: 'Ativos' },
  { value: 'overdue',  label: 'Em atraso' },
  { value: 'returned', label: 'Devolvidos' },
]

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR')
}

export function LoansPage() {
  const [loans,      setLoans]      = useState<BookLoan[]>([])
  const [pagination, setPagination] = useState({ page: 1, per_page: 15, total: 0, last_page: 1 })
  const [page,       setPage]       = useState(1)
  const [status,     setStatus]     = useState<LoanStatus | ''>('')
  const [loading,    setLoading]    = useState(true)
  const [error,      setError]      = useState<string | null>(null)
  const [modal,      setModal]      = useState(false)
  const [returning,  setReturning]  = useState<number | null>(null)
  const [exporting,  setExporting]  = useState(false)

  const handleExport = async () => {
    setExporting(true)
    try {
      const token = localStorage.getItem('auth_token') ?? ''
      const params = new URLSearchParams()
      if (status) params.set('status', status)
      const url = `/api/v1/reports/loans/export?${params}`
      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      const blob = await res.blob()
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `movimentacao_${new Date().toISOString().slice(0, 10)}.csv`
      a.click()
      URL.revokeObjectURL(a.href)
    } catch {
      alert('Erro ao exportar relatório.')
    } finally {
      setExporting(false)
    }
  }

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await loanService.list({
        page,
        per_page: 15,
        ...(status ? { status } : {}),
      })
      setLoans(res.data)
      setPagination(res.meta.pagination)
    } catch {
      setError('Não foi possível carregar os empréstimos.')
    } finally {
      setLoading(false)
    }
  }, [page, status])

  useEffect(() => { load() }, [load])

  const handleReturn = async (loan: BookLoan) => {
    if (!confirm(`Confirmar devolução de "${loan.book.title}"?`)) return
    setReturning(loan.id)
    try { await loanService.returnLoan(loan.id); await load() }
    catch (err: unknown) {
      const msg = (err as { response?: { data?: { errors?: { loan?: string[] } } } })?.response?.data?.errors?.loan?.[0]
      alert(msg ?? 'Erro ao registrar devolução.')
    } finally { setReturning(null) }
  }

  return (
    <div className="p-8" data-testid="loans-page">
      <PageHeader
        badge="Circulação"
        title="Empréstimos"
        actions={
          <>
            <select
              value={status}
              onChange={e => { setStatus(e.target.value as LoanStatus | ''); setPage(1) }}
              className="px-3 h-10 border border-border rounded-xl text-sm bg-card focus:outline-none focus:ring-2 focus:ring-accent/40 transition-all"
              data-testid="filter-status"
              aria-label="Filtrar por status"
            >
              {STATUS_FILTERS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
            </select>
            <button
              onClick={handleExport}
              disabled={exporting}
              className="inline-flex items-center gap-2 px-4 h-10 border border-border text-foreground rounded-xl text-sm font-medium bg-card hover:bg-muted hover:border-accent/30 disabled:opacity-50 transition-all duration-200"
              data-testid="btn-export"
            >
              {exporting ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
              Exportar CSV
            </button>
            <button
              onClick={() => setModal(true)}
              className="inline-flex items-center gap-2 px-4 h-10 rounded-xl bg-gradient-to-r from-accent to-accent-secondary text-white text-sm font-medium shadow-sm hover:shadow-accent hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200"
              data-testid="btn-new-loan"
            >
              <Plus size={15} />
              Novo Empréstimo
            </button>
          </>
        }
      />

      {loading && (
        <div className="flex items-center justify-center py-24" data-testid="loading-state">
          <Loader2 className="animate-spin text-accent/50" size={28} />
        </div>
      )}

      {error && !loading && (
        <div className="text-center py-24" data-testid="error-state" role="alert">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-red-50 mb-3">
            <BookMarked size={20} className="text-red-400" />
          </div>
          <p className="text-sm text-muted-foreground">{error}</p>
          <button onClick={load} className="mt-3 text-sm text-accent hover:underline">Tentar novamente</button>
        </div>
      )}

      {!loading && !error && loans.length === 0 && (
        <div className="text-center py-24" data-testid="empty-state">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-accent/10 to-accent-secondary/5 mb-4">
            <BookMarked size={26} className="text-accent" />
          </div>
          <p className="text-sm text-muted-foreground">Nenhum empréstimo encontrado.</p>
        </div>
      )}

      {!loading && !error && loans.length > 0 && (
        <div className="bg-card rounded-2xl border border-border shadow-md overflow-hidden" data-testid="loans-table-container">
          <table className="w-full text-sm" aria-label="Lista de empréstimos">
            <thead className="bg-muted border-b border-border">
              <tr>
                <th scope="col" className="text-left px-5 py-3.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Leitor</th>
                <th scope="col" className="text-left px-5 py-3.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Livro</th>
                <th scope="col" className="text-left px-5 py-3.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Empréstimo</th>
                <th scope="col" className="text-left px-5 py-3.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Prazo</th>
                <th scope="col" className="text-left px-5 py-3.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Status</th>
                <th scope="col" className="px-5 py-3.5 text-xs font-medium text-muted-foreground uppercase tracking-wide text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {loans.map(loan => (
                <tr
                  key={loan.id}
                  className="border-b border-border/50 last:border-0 hover:bg-accent/[0.02] transition-colors"
                  data-testid={`loan-row-${loan.id}`}
                >
                  <td className="px-5 py-3.5 font-medium text-foreground">{loan.user.name}</td>
                  <td className="px-5 py-3.5 text-muted-foreground max-w-[180px] truncate">{loan.book.title}</td>
                  <td className="px-5 py-3.5 text-muted-foreground text-xs font-mono">{formatDate(loan.borrowed_at)}</td>
                  <td className="px-5 py-3.5 text-muted-foreground text-xs font-mono">{formatDate(loan.due_date)}</td>
                  <td className="px-5 py-3.5"><LoanStatusBadge status={loan.status} /></td>
                  <td className="px-5 py-3.5 text-right">
                    {loan.status !== 'returned' && (
                      <button
                        onClick={() => handleReturn(loan)}
                        disabled={returning === loan.id}
                        className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium border border-border text-foreground bg-card hover:bg-muted hover:border-accent/30 rounded-lg transition-all duration-200 disabled:opacity-40"
                        aria-label={`Devolver ${loan.book.title}`}
                        data-testid={`btn-return-${loan.id}`}
                      >
                        {returning === loan.id
                          ? <Loader2 size={12} className="animate-spin" />
                          : <RotateCcw size={12} />}
                        Devolver
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {pagination.last_page > 1 && (
            <div className="flex items-center justify-between px-5 py-3.5 border-t border-border bg-muted/50" data-testid="pagination">
              <p className="text-xs text-muted-foreground font-mono">
                {pagination.total} empréstimo{pagination.total !== 1 ? 's' : ''}
              </p>
              <div className="flex gap-1">
                {Array.from({ length: pagination.last_page }, (_, i) => i + 1).map(p => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-8 h-8 rounded-lg text-xs font-medium transition-all duration-200 ${
                      p === pagination.page
                        ? 'bg-gradient-to-r from-accent to-accent-secondary text-white shadow-accent'
                        : 'text-muted-foreground hover:bg-muted'
                    }`}
                    aria-label={`Página ${p}`}
                    aria-current={p === pagination.page ? 'page' : undefined}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {modal && (
        <LoanFormModal
          onClose={() => setModal(false)}
          onSaved={() => { setModal(false); load() }}
        />
      )}
    </div>
  )
}
