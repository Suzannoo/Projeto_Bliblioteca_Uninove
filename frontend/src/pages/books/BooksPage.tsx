import { useCallback, useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Loader2, BookOpen, Search } from 'lucide-react'
import { bookService } from '@/services/bookService'
import { categoryService } from '@/services/categoryService'
import { QuantityBadge } from '@/components/ui/QuantityBadge'
import { PageHeader } from '@/components/ui/PageHeader'
import { BookFormModal } from './BookFormModal'
import type { Book } from '@/types/book'
import type { Category } from '@/types/category'

export function BooksPage() {
  const [books,      setBooks]      = useState<Book[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [pagination, setPagination] = useState({ page: 1, per_page: 15, total: 0, last_page: 1 })
  const [page,       setPage]       = useState(1)
  const [search,     setSearch]     = useState('')
  const [catFilter,  setCatFilter]  = useState<number | ''>('')
  const [loading,    setLoading]    = useState(true)
  const [error,      setError]      = useState<string | null>(null)
  const [modal,      setModal]      = useState<{ open: boolean; book?: Book | null }>({ open: false })
  const [deleting,   setDeleting]   = useState<number | null>(null)

  useEffect(() => {
    categoryService.list().then(setCategories).catch(() => {})
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await bookService.list({
        page,
        per_page: 15,
        ...(catFilter ? { category_id: Number(catFilter) } : {}),
        ...(search.trim() ? { search: search.trim() } : {}),
      })
      setBooks(res.data)
      setPagination(res.meta.pagination)
    } catch {
      setError('Não foi possível carregar os livros.')
    } finally {
      setLoading(false)
    }
  }, [page, catFilter, search])

  useEffect(() => { load() }, [load])

  const handleDelete = async (b: Book) => {
    if (!confirm(`Excluir "${b.title}"?`)) return
    setDeleting(b.id)
    try { await bookService.remove(b.id); await load() }
    catch { alert('Erro ao excluir livro.') }
    finally { setDeleting(null) }
  }

  return (
    <div className="p-8" data-testid="books-page">
      <PageHeader
        badge="Acervo"
        title="Livros"
        actions={
          <>
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Buscar título ou autor..."
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1) }}
                className="pl-9 pr-3 h-10 border border-border rounded-xl text-sm w-52 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/50 transition-all bg-transparent"
                data-testid="input-search"
                aria-label="Buscar livros"
              />
            </div>
            <select
              value={catFilter}
              onChange={e => { setCatFilter(e.target.value ? Number(e.target.value) : ''); setPage(1) }}
              className="px-3 h-10 border border-border rounded-xl text-sm bg-card focus:outline-none focus:ring-2 focus:ring-accent/40 transition-all"
              data-testid="filter-category"
              aria-label="Filtrar por categoria"
            >
              <option value="">Todas as categorias</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <button
              onClick={() => setModal({ open: true, book: null })}
              className="inline-flex items-center gap-2 px-4 h-10 rounded-xl bg-gradient-to-r from-accent to-accent-secondary text-white text-sm font-medium shadow-sm hover:shadow-accent hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200"
              data-testid="btn-new-book"
            >
              <Plus size={15} />
              Novo Livro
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
            <BookOpen size={20} className="text-red-400" />
          </div>
          <p className="text-sm text-muted-foreground">{error}</p>
          <button
            onClick={load}
            className="mt-3 text-sm text-accent hover:underline"
          >
            Tentar novamente
          </button>
        </div>
      )}

      {!loading && !error && books.length === 0 && (
        <div className="text-center py-24" data-testid="empty-state">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-accent/10 to-accent-secondary/5 mb-4">
            <BookOpen size={26} className="text-accent" />
          </div>
          <p className="text-sm text-muted-foreground">Nenhum livro encontrado.</p>
        </div>
      )}

      {!loading && !error && books.length > 0 && (
        <div className="bg-card rounded-2xl border border-border shadow-md overflow-hidden" data-testid="books-table-container">
          <table className="w-full text-sm" aria-label="Lista de livros">
            <thead className="bg-muted border-b border-border">
              <tr>
                <th scope="col" className="text-left px-5 py-3.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Título</th>
                <th scope="col" className="text-left px-5 py-3.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Autor</th>
                <th scope="col" className="text-left px-5 py-3.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Categoria</th>
                <th scope="col" className="text-left px-5 py-3.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Qtd.</th>
                <th scope="col" className="px-5 py-3.5 text-xs font-medium text-muted-foreground uppercase tracking-wide text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {books.map(b => (
                <tr
                  key={b.id}
                  className="border-b border-border/50 last:border-0 hover:bg-accent/[0.02] transition-colors"
                  data-testid={`book-row-${b.id}`}
                >
                  <td className="px-5 py-3.5 font-medium text-foreground">{b.title}</td>
                  <td className="px-5 py-3.5 text-muted-foreground">{b.author}</td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-medium bg-muted text-muted-foreground border border-border">
                      {b.category?.name ?? '—'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5"><QuantityBadge quantity={b.quantity} /></td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setModal({ open: true, book: b })}
                        className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-all duration-200"
                        aria-label={`Editar ${b.title}`}
                        data-testid={`btn-edit-${b.id}`}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(b)}
                        disabled={deleting === b.id}
                        className="p-1.5 text-muted-foreground hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 disabled:opacity-40"
                        aria-label={`Excluir ${b.title}`}
                        data-testid={`btn-delete-${b.id}`}
                      >
                        {deleting === b.id
                          ? <Loader2 size={14} className="animate-spin" />
                          : <Trash2 size={14} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {pagination.last_page > 1 && (
            <div className="flex items-center justify-between px-5 py-3.5 border-t border-border bg-muted/50" data-testid="pagination">
              <p className="text-xs text-muted-foreground font-mono">
                {pagination.total} livro{pagination.total !== 1 ? 's' : ''}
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

      {modal.open && (
        <BookFormModal
          book={modal.book}
          onClose={() => setModal({ open: false })}
          onSaved={() => { setModal({ open: false }); load() }}
        />
      )}
    </div>
  )
}
