import { useCallback, useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Loader2, Users } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { userService } from '@/services/userService'
import { RoleBadge } from '@/components/ui/RoleBadge'
import { PageHeader } from '@/components/ui/PageHeader'
import { UserFormModal } from './UserFormModal'
import { displayCpf, displayPhone } from '@/lib/masks'
import type { PaginationMeta, User, UserRole } from '@/types/user'

const ROLE_FILTERS: { value: UserRole | ''; label: string }[] = [
  { value: '',             label: 'Todos' },
  { value: 'admin',        label: 'Admin' },
  { value: 'bibliotecario',label: 'Bibliotecário' },
  { value: 'leitor',       label: 'Leitor' },
]

export function UsersPage() {
  const authUser = useAuthStore((s) => s.user)
  const isAdmin  = authUser?.role === 'admin'

  const [users,      setUsers]      = useState<User[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [page,       setPage]       = useState(1)
  const [roleFilter, setRoleFilter] = useState<UserRole | ''>('')
  const [loading,    setLoading]    = useState(true)
  const [error,      setError]      = useState<string | null>(null)
  const [modal,      setModal]      = useState<{ open: boolean; user?: User | null }>({ open: false })
  const [deleting,   setDeleting]   = useState<number | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await userService.list({
        page,
        per_page: 15,
        ...(roleFilter ? { role: roleFilter } : {}),
      })
      setUsers(res.data)
      setPagination(res.meta.pagination)
    } catch {
      setError('Não foi possível carregar os usuários.')
    } finally {
      setLoading(false)
    }
  }, [page, roleFilter])

  useEffect(() => { load() }, [load])

  const canEdit = (u: User) => isAdmin || (authUser?.role === 'bibliotecario' && u.role === 'leitor')
  const canDelete = (u: User) => isAdmin && u.id !== authUser?.id

  const handleDelete = async (u: User) => {
    if (!confirm(`Excluir ${u.name}? Esta ação é irreversível.`)) return
    setDeleting(u.id)
    try {
      await userService.remove(u.id)
      await load()
    } catch {
      alert('Erro ao excluir usuário.')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div className="p-8" data-testid="users-page">
      <PageHeader
        badge="Gestão"
        title="Usuários"
        actions={
          <>
            <select
              value={roleFilter}
              onChange={e => { setRoleFilter(e.target.value as UserRole | ''); setPage(1) }}
              className="px-3 h-10 border border-border rounded-xl text-sm bg-card focus:outline-none focus:ring-2 focus:ring-accent/40 transition-all"
              data-testid="filter-role"
              aria-label="Filtrar por perfil"
            >
              {ROLE_FILTERS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
            </select>
            <button
              onClick={() => setModal({ open: true, user: null })}
              className="inline-flex items-center gap-2 px-4 h-10 rounded-xl bg-gradient-to-r from-accent to-accent-secondary text-white text-sm font-medium shadow-sm hover:shadow-accent hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200"
              data-testid="btn-new-user"
            >
              <Plus size={15} />
              Novo Usuário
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
            <Users size={20} className="text-red-400" />
          </div>
          <p className="text-sm text-muted-foreground">{error}</p>
          <button onClick={load} className="mt-3 text-sm text-accent hover:underline">Tentar novamente</button>
        </div>
      )}

      {!loading && !error && users.length === 0 && (
        <div className="text-center py-24" data-testid="empty-state">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-accent/10 to-accent-secondary/5 mb-4">
            <Users size={26} className="text-accent" />
          </div>
          <p className="text-sm text-muted-foreground">Nenhum usuário encontrado.</p>
        </div>
      )}

      {!loading && !error && users.length > 0 && (
        <div className="bg-card rounded-2xl border border-border shadow-md overflow-hidden" data-testid="users-table-container">
          <table className="w-full text-sm" aria-label="Lista de usuários">
            <thead className="bg-muted border-b border-border">
              <tr>
                <th scope="col" className="text-left px-5 py-3.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Nome</th>
                <th scope="col" className="text-left px-5 py-3.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">E-mail</th>
                <th scope="col" className="text-left px-5 py-3.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Perfil</th>
                <th scope="col" className="text-left px-5 py-3.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">CPF</th>
                <th scope="col" className="text-left px-5 py-3.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Telefone</th>
                <th scope="col" className="px-5 py-3.5 text-xs font-medium text-muted-foreground uppercase tracking-wide text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr
                  key={u.id}
                  className="border-b border-border/50 last:border-0 hover:bg-accent/[0.02] transition-colors"
                  data-testid={`user-row-${u.id}`}
                >
                  <td className="px-5 py-3.5 font-medium text-foreground">{u.name}</td>
                  <td className="px-5 py-3.5 text-muted-foreground">{u.email}</td>
                  <td className="px-5 py-3.5"><RoleBadge role={u.role} /></td>
                  <td className="px-5 py-3.5 text-muted-foreground font-mono text-xs">{displayCpf(u.cpf)}</td>
                  <td className="px-5 py-3.5 text-muted-foreground">{displayPhone(u.phone)}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      {canEdit(u) && (
                        <button
                          onClick={() => setModal({ open: true, user: u })}
                          className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-all duration-200"
                          aria-label={`Editar ${u.name}`}
                          data-testid={`btn-edit-${u.id}`}
                        >
                          <Pencil size={14} />
                        </button>
                      )}
                      {canDelete(u) && (
                        <button
                          onClick={() => handleDelete(u)}
                          disabled={deleting === u.id}
                          className="p-1.5 text-muted-foreground hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 disabled:opacity-40"
                          aria-label={`Excluir ${u.name}`}
                          data-testid={`btn-delete-${u.id}`}
                        >
                          {deleting === u.id
                            ? <Loader2 size={14} className="animate-spin" />
                            : <Trash2 size={14} />}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {pagination && pagination.last_page > 1 && (
            <div className="flex items-center justify-between px-5 py-3.5 border-t border-border bg-muted/50" data-testid="pagination">
              <p className="text-xs text-muted-foreground font-mono">
                {pagination.total} usuário{pagination.total !== 1 ? 's' : ''}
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
        <UserFormModal
          user={modal.user}
          onClose={() => setModal({ open: false })}
          onSaved={() => { setModal({ open: false }); load() }}
        />
      )}
    </div>
  )
}
