import { useCallback, useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Loader2, Tag, Check, X } from 'lucide-react'
import { categoryService } from '@/services/categoryService'
import { PageHeader } from '@/components/ui/PageHeader'
import type { Category } from '@/types/category'

export function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading,    setLoading]    = useState(true)
  const [error,      setError]      = useState<string | null>(null)
  const [newName,    setNewName]    = useState('')
  const [creating,   setCreating]   = useState(false)
  const [editing,    setEditing]    = useState<{ id: number; name: string } | null>(null)
  const [saving,     setSaving]     = useState(false)
  const [deleting,   setDeleting]   = useState<number | null>(null)
  const [formError,  setFormError]  = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try { setCategories(await categoryService.list()) }
    catch { setError('Não foi possível carregar as categorias.') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    setFormError(null)
    setSaving(true)
    try {
      await categoryService.create({ name: newName.trim() })
      setNewName('')
      setCreating(false)
      await load()
    } catch (err: unknown) {
      const data = (err as { response?: { data?: { errors?: Record<string, string[]> } } })?.response?.data
      setFormError(data?.errors?.name?.[0] ?? 'Erro ao criar categoria.')
    } finally { setSaving(false) }
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing) return
    setFormError(null)
    setSaving(true)
    try {
      await categoryService.update(editing.id, { name: editing.name.trim() })
      setEditing(null)
      await load()
    } catch (err: unknown) {
      const data = (err as { response?: { data?: { errors?: Record<string, string[]> } } })?.response?.data
      setFormError(data?.errors?.name?.[0] ?? 'Erro ao atualizar categoria.')
    } finally { setSaving(false) }
  }

  const handleDelete = async (c: Category) => {
    if (!confirm(`Excluir "${c.name}"?`)) return
    setDeleting(c.id)
    try { await categoryService.remove(c.id); await load() }
    catch (err: unknown) {
      const detail = (err as { response?: { data?: { errors?: { category?: string[] } } } })?.response?.data?.errors?.category?.[0]
      alert(detail ?? 'Erro ao excluir categoria.')
    }
    finally { setDeleting(null) }
  }

  const inputCls = 'flex-1 px-3 h-10 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/50 transition-all bg-transparent'

  return (
    <div className="p-8" data-testid="categories-page">
      <PageHeader
        badge="Categorias"
        title="Categorias"
        actions={
          !creating ? (
            <button
              onClick={() => { setCreating(true); setFormError(null) }}
              className="inline-flex items-center gap-2 px-4 h-10 rounded-xl bg-gradient-to-r from-accent to-accent-secondary text-white text-sm font-medium shadow-sm hover:shadow-accent hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200"
              data-testid="btn-new-category"
            >
              <Plus size={15} />
              Nova Categoria
            </button>
          ) : undefined
        }
      />

      {creating && (
        <form
          onSubmit={handleCreate}
          className="bg-card rounded-2xl border border-border shadow-md p-4 mb-5 flex items-center gap-3"
          data-testid="create-form"
        >
          <input
            type="text"
            autoFocus
            required
            value={newName}
            onChange={e => setNewName(e.target.value)}
            placeholder="Nome da categoria"
            className={inputCls}
            data-testid="input-new-name"
            aria-label="Nome da nova categoria"
            aria-describedby={formError ? 'form-error' : undefined}
          />
          {formError && (
            <p id="form-error" role="alert" className="text-xs text-red-600 shrink-0" data-testid="form-error">
              {formError}
            </p>
          )}
          <button
            type="submit"
            disabled={saving}
            data-testid="btn-save-new"
            className="p-2 rounded-xl bg-gradient-to-r from-accent to-accent-secondary text-white hover:shadow-accent disabled:opacity-60 transition-all duration-200 shrink-0"
            aria-label="Salvar"
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
          </button>
          <button
            type="button"
            onClick={() => { setCreating(false); setNewName(''); setFormError(null) }}
            className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-xl transition-all duration-200 shrink-0"
            aria-label="Cancelar"
            data-testid="btn-cancel-new"
          >
            <X size={15} />
          </button>
        </form>
      )}

      {loading && (
        <div className="flex items-center justify-center py-24" data-testid="loading-state">
          <Loader2 className="animate-spin text-accent/50" size={28} />
        </div>
      )}

      {error && !loading && (
        <div className="text-center py-24" data-testid="error-state" role="alert">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-red-50 mb-3">
            <Tag size={20} className="text-red-400" />
          </div>
          <p className="text-sm text-muted-foreground">{error}</p>
          <button onClick={load} className="mt-3 text-sm text-accent hover:underline">Tentar novamente</button>
        </div>
      )}

      {!loading && !error && categories.length === 0 && (
        <div className="text-center py-24" data-testid="empty-state">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-accent/10 to-accent-secondary/5 mb-4">
            <Tag size={26} className="text-accent" />
          </div>
          <p className="text-sm text-muted-foreground">Nenhuma categoria cadastrada.</p>
        </div>
      )}

      {!loading && !error && categories.length > 0 && (
        <div className="bg-card rounded-2xl border border-border shadow-md overflow-hidden" data-testid="categories-list">
          {categories.map((c, idx) => (
            <div
              key={c.id}
              className={`flex items-center gap-3 px-5 py-3.5 hover:bg-accent/[0.02] transition-colors ${idx < categories.length - 1 ? 'border-b border-border/50' : ''}`}
              data-testid={`category-row-${c.id}`}
            >
              {editing?.id === c.id ? (
                <form onSubmit={handleUpdate} className="flex-1 flex items-center gap-3" data-testid="edit-form">
                  <input
                    type="text"
                    autoFocus
                    required
                    value={editing.name}
                    onChange={e => setEditing({ ...editing, name: e.target.value })}
                    className={inputCls}
                    data-testid="input-edit-name"
                    aria-label="Editar nome da categoria"
                  />
                  {formError && (
                    <p role="alert" className="text-xs text-red-600 shrink-0" data-testid="edit-error">{formError}</p>
                  )}
                  <button type="submit" disabled={saving}
                    className="p-1.5 rounded-lg bg-gradient-to-r from-accent to-accent-secondary text-white hover:shadow-accent disabled:opacity-60 transition-all duration-200 shrink-0"
                    aria-label="Salvar edição" data-testid="btn-save-edit">
                    {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                  </button>
                  <button type="button" onClick={() => { setEditing(null); setFormError(null) }}
                    className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-all duration-200 shrink-0"
                    aria-label="Cancelar edição" data-testid="btn-cancel-edit">
                    <X size={14} />
                  </button>
                </form>
              ) : (
                <>
                  <div className="flex-1 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent/10 to-accent-secondary/5 flex items-center justify-center flex-shrink-0">
                      <Tag size={14} className="text-accent" />
                    </div>
                    <div>
                      <span className="text-sm font-medium text-foreground">{c.name}</span>
                      <span className="ml-2 font-mono text-xs text-muted-foreground">
                        {c.books_count ?? 0} livro{c.books_count !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => { setEditing({ id: c.id, name: c.name }); setFormError(null) }}
                    className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-all duration-200"
                    aria-label={`Editar ${c.name}`}
                    data-testid={`btn-edit-${c.id}`}
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(c)}
                    disabled={deleting === c.id}
                    className="p-1.5 text-muted-foreground hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 disabled:opacity-40"
                    aria-label={`Excluir ${c.name}`}
                    data-testid={`btn-delete-${c.id}`}
                  >
                    {deleting === c.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
