import { useEffect, useState } from 'react'
import { X, Loader2 } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { userService } from '@/services/userService'
import { formatCpf, formatPhone, cleanDigits } from '@/lib/masks'
import type { CreateUserDTO, User, UserRole } from '@/types/user'

interface Props {
  user?: User | null
  onClose: () => void
  onSaved: () => void
}

const ROLES: { value: UserRole; label: string }[] = [
  { value: 'admin',         label: 'Admin' },
  { value: 'bibliotecario', label: 'Bibliotecário' },
  { value: 'leitor',        label: 'Leitor' },
]

export function UserFormModal({ user, onClose, onSaved }: Props) {
  const authUser = useAuthStore((s) => s.user)
  const isAdmin  = authUser?.role === 'admin'
  const isEditing = !!user

  const [name,     setName]     = useState(user?.name ?? '')
  const [email,    setEmail]    = useState(user?.email ?? '')
  const [password, setPassword] = useState('')
  const [role,     setRole]     = useState<UserRole>(user?.role ?? 'leitor')
  const [cpf,      setCpf]      = useState(user?.cpf ? formatCpf(user.cpf) : '')
  const [phone,    setPhone]    = useState(user?.phone ? formatPhone(user.phone) : '')
  const [error,    setError]    = useState<string | null>(null)
  const [loading,  setLoading]  = useState(false)

  const isReader = role === 'leitor'

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const rawCpf   = cleanDigits(cpf) || undefined
      const rawPhone = cleanDigits(phone) || undefined
      const payload: CreateUserDTO = { name, email, password, role, cpf: rawCpf, phone: rawPhone }

      if (isEditing) {
        const { password: _pw, ...rest } = payload
        const update = (!_pw || isReader) ? rest : payload
        await userService.update(user.id, update)
      } else {
        const { password: _pw, ...rest } = payload
        const createPayload = isReader ? rest : payload
        await userService.create(createPayload as CreateUserDTO)
      }
      onSaved()
    } catch (err: unknown) {
      const data = (err as { response?: { data?: { errors?: Record<string, string[]>; detail?: string; message?: string } } })?.response?.data
      const msg = data?.errors
        ? Object.values(data.errors).flat().join(' ')
        : data?.detail ?? data?.message ?? 'Erro ao salvar usuário.'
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
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      data-testid="user-form-modal"
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div className="relative bg-card rounded-2xl shadow-xl border border-border w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <h2 id="modal-title" className="font-display text-xl text-foreground">
            {isEditing ? 'Editar Usuário' : 'Novo Usuário'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-all duration-200"
            data-testid="btn-close-modal"
            aria-label="Fechar"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          <div>
            <label htmlFor="u-name" className="block text-sm font-medium text-foreground mb-1.5">Nome *</label>
            <input id="u-name" type="text" required value={name} onChange={e => setName(e.target.value)}
              className={inputCls} data-testid="input-name" />
          </div>

          <div>
            <label htmlFor="u-email" className="block text-sm font-medium text-foreground mb-1.5">E-mail *</label>
            <input id="u-email" type="email" required value={email} onChange={e => setEmail(e.target.value)}
              className={inputCls} data-testid="input-email" />
          </div>

          {!isReader && (
            <div>
              <label htmlFor="u-password" className="block text-sm font-medium text-foreground mb-1.5">
                Senha {isEditing ? '(deixe em branco para manter)' : '*'}
              </label>
              <input id="u-password" type="password" value={password}
                onChange={e => setPassword(e.target.value)}
                required={!isEditing}
                className={inputCls} data-testid="input-password" />
            </div>
          )}

          {isAdmin && (
            <div>
              <label htmlFor="u-role" className="block text-sm font-medium text-foreground mb-1.5">Perfil *</label>
              <select id="u-role" value={role} onChange={e => setRole(e.target.value as UserRole)}
                className={inputCls} data-testid="select-role">
                {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="u-cpf" className="block text-sm font-medium text-foreground mb-1.5">CPF</label>
              <input id="u-cpf" type="text" value={cpf}
                onChange={e => setCpf(formatCpf(e.target.value))}
                placeholder="000.000.000-00" maxLength={14}
                className={inputCls} data-testid="input-cpf" />
            </div>
            <div>
              <label htmlFor="u-phone" className="block text-sm font-medium text-foreground mb-1.5">Telefone</label>
              <input id="u-phone" type="text" value={phone}
                onChange={e => setPhone(formatPhone(e.target.value))}
                placeholder="(00) 00000-0000" maxLength={15}
                className={inputCls} data-testid="input-phone" />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600 bg-red-50 border border-red-100 px-4 py-2.5 rounded-xl"
              data-testid="form-error">
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 px-4 h-10 border border-border text-foreground rounded-xl text-sm font-medium hover:bg-muted transition-all duration-200"
              data-testid="btn-cancel">
              Cancelar
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 inline-flex items-center justify-center gap-2 h-10 rounded-xl bg-gradient-to-r from-accent to-accent-secondary text-white text-sm font-medium hover:shadow-accent hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none transition-all duration-200"
              data-testid="btn-save">
              {loading && <Loader2 size={14} className="animate-spin" />}
              {loading ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
