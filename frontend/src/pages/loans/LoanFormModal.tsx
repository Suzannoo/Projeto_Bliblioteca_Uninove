import { useEffect, useState } from 'react'
import { X, Loader2 } from 'lucide-react'
import { loanService } from '@/services/loanService'
import { userService } from '@/services/userService'
import { bookService } from '@/services/bookService'
import type { User } from '@/types/user'
import type { Book } from '@/types/book'

interface Props {
  onClose: () => void
  onSaved: () => void
}

export function LoanFormModal({ onClose, onSaved }: Props) {
  const [readers,  setReaders]  = useState<User[]>([])
  const [books,    setBooks]    = useState<Book[]>([])
  const [userId,   setUserId]   = useState<number | ''>('')
  const [bookId,   setBookId]   = useState<number | ''>('')
  const [error,    setError]    = useState<string | null>(null)
  const [loading,  setLoading]  = useState(false)

  useEffect(() => {
    Promise.all([
      userService.list({ role: 'leitor', per_page: 100 }),
      bookService.list({ per_page: 100 }),
    ]).then(([usersRes, booksRes]) => {
      setReaders(usersRes.data)
      setBooks(booksRes.data.filter(b => b.quantity > 0))
    }).catch(() => {})

    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId || !bookId) { setError('Selecione leitor e livro.'); return }
    setError(null)
    setLoading(true)
    try {
      await loanService.create({ user_id: Number(userId), book_id: Number(bookId) })
      onSaved()
    } catch (err: unknown) {
      const data = (err as { response?: { data?: { errors?: Record<string, string[]>; detail?: string; message?: string } } })?.response?.data
      const msg = data?.errors
        ? Object.values(data.errors).flat().join(' ')
        : data?.detail ?? data?.message ?? 'Erro ao registrar empréstimo.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const inputCls = 'w-full px-3 h-10 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/50 transition-all bg-transparent'

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="loan-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      data-testid="loan-form-modal"
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div className="relative bg-card rounded-2xl shadow-xl border border-border w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <h2 id="loan-modal-title" className="font-display text-xl text-foreground">
            Novo Empréstimo
          </h2>
          <button
            onClick={onClose}
            aria-label="Fechar"
            data-testid="btn-close-modal"
            className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-all duration-200"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          <div>
            <label htmlFor="l-reader" className="block text-sm font-medium text-foreground mb-1.5">
              Leitor *
            </label>
            <select id="l-reader" value={userId} onChange={e => setUserId(Number(e.target.value))}
              className={inputCls} data-testid="select-reader">
              <option value="">Selecione o leitor...</option>
              {readers.map(r => (
                <option key={r.id} value={r.id}>{r.name} — {r.email}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="l-book" className="block text-sm font-medium text-foreground mb-1.5">
              Livro *
            </label>
            <select id="l-book" value={bookId} onChange={e => setBookId(Number(e.target.value))}
              className={inputCls} data-testid="select-book">
              <option value="">Selecione o livro...</option>
              {books.map(b => (
                <option key={b.id} value={b.id}>
                  {b.title} — {b.author} ({b.quantity} disponível{b.quantity !== 1 ? 'is' : ''})
                </option>
              ))}
            </select>
            {books.length === 0 && (
              <p className="text-xs text-amber-600 mt-1.5">Nenhum livro com exemplares disponíveis.</p>
            )}
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600 bg-red-50 border border-red-100 px-4 py-2.5 rounded-xl"
              data-testid="form-error">
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} data-testid="btn-cancel"
              className="flex-1 px-4 h-10 border border-border text-foreground rounded-xl text-sm font-medium hover:bg-muted transition-all duration-200">
              Cancelar
            </button>
            <button type="submit" disabled={loading} data-testid="btn-save"
              className="flex-1 inline-flex items-center justify-center gap-2 h-10 rounded-xl bg-gradient-to-r from-accent to-accent-secondary text-white text-sm font-medium hover:shadow-accent hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none transition-all duration-200">
              {loading && <Loader2 size={14} className="animate-spin" />}
              {loading ? 'Registrando...' : 'Registrar Empréstimo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
