import { useEffect, useState } from 'react'
import { X, Loader2 } from 'lucide-react'
import { bookService } from '@/services/bookService'
import { categoryService } from '@/services/categoryService'
import type { Book, CreateBookDTO } from '@/types/book'
import type { Category } from '@/types/category'

interface Props {
  book?: Book | null
  onClose: () => void
  onSaved: () => void
}

export function BookFormModal({ book, onClose, onSaved }: Props) {
  const isEditing = !!book

  const [title,      setTitle]      = useState(book?.title ?? '')
  const [author,     setAuthor]     = useState(book?.author ?? '')
  const [quantity,   setQuantity]   = useState(book?.quantity ?? 0)
  const [categoryId, setCategoryId] = useState<number | ''>(book?.category_id ?? '')
  const [categories, setCategories] = useState<Category[]>([])
  const [error,      setError]      = useState<string | null>(null)
  const [loading,    setLoading]    = useState(false)

  useEffect(() => {
    categoryService.list().then(setCategories).catch(() => {})
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!categoryId) { setError('Selecione uma categoria.'); return }
    setError(null)
    setLoading(true)
    try {
      const payload: CreateBookDTO = { title, author, quantity: Number(quantity), category_id: Number(categoryId) }
      if (isEditing) {
        await bookService.update(book.id, payload)
      } else {
        await bookService.create(payload)
      }
      onSaved()
    } catch (err: unknown) {
      const data = (err as { response?: { data?: { errors?: Record<string, string[]>; detail?: string; message?: string } } })?.response?.data
      const msg = data?.errors
        ? Object.values(data.errors).flat().join(' ')
        : data?.detail ?? data?.message ?? 'Erro ao salvar livro.'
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
      aria-labelledby="book-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      data-testid="book-form-modal"
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div className="relative bg-card rounded-2xl shadow-xl border border-border w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <h2 id="book-modal-title" className="font-display text-xl text-foreground">
            {isEditing ? 'Editar Livro' : 'Novo Livro'}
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
            <label htmlFor="b-title" className="block text-sm font-medium text-foreground mb-1.5">Título *</label>
            <input id="b-title" type="text" required value={title} onChange={e => setTitle(e.target.value)}
              className={inputCls} data-testid="input-title" />
          </div>

          <div>
            <label htmlFor="b-author" className="block text-sm font-medium text-foreground mb-1.5">Autor *</label>
            <input id="b-author" type="text" required value={author} onChange={e => setAuthor(e.target.value)}
              className={inputCls} data-testid="input-author" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="b-quantity" className="block text-sm font-medium text-foreground mb-1.5">Quantidade *</label>
              <input id="b-quantity" type="number" min={0} required value={quantity}
                onChange={e => setQuantity(Number(e.target.value))}
                className={inputCls} data-testid="input-quantity" />
            </div>
            <div>
              <label htmlFor="b-category" className="block text-sm font-medium text-foreground mb-1.5">Categoria *</label>
              <select id="b-category" value={categoryId} onChange={e => setCategoryId(Number(e.target.value))}
                className={inputCls} data-testid="select-category">
                <option value="">Selecione...</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600 bg-red-50 border border-red-100 px-4 py-2.5 rounded-xl" data-testid="form-error">
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              data-testid="btn-cancel"
              className="flex-1 px-4 h-10 border border-border text-foreground rounded-xl text-sm font-medium hover:bg-muted transition-all duration-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              data-testid="btn-save"
              className="flex-1 inline-flex items-center justify-center gap-2 h-10 rounded-xl bg-gradient-to-r from-accent to-accent-secondary text-white text-sm font-medium hover:shadow-accent hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none transition-all duration-200"
            >
              {loading && <Loader2 size={14} className="animate-spin" />}
              {loading ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
