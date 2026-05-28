import { NavLink } from 'react-router-dom'
import { Users, BookOpen, LogOut, Tag, BookMarked, LayoutDashboard } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { authService } from '@/services/authService'
import { cn } from '@/lib/cn'

const navItems = [
  { to: '/dashboard',  label: 'Dashboard',   icon: LayoutDashboard, badge: 'PAINEL' },
  { to: '/usuarios',   label: 'Usuários',     icon: Users,           badge: 'GESTÃO' },
  { to: '/livros',     label: 'Acervo',       icon: BookOpen,        badge: 'ACERVO' },
  { to: '/categorias', label: 'Categorias',   icon: Tag,             badge: 'CATEG' },
  { to: '/emprestimos',label: 'Empréstimos',  icon: BookMarked,      badge: 'CIRCULAÇÃO' },
]

export function Sidebar() {
  const { user, logout } = useAuthStore()

  const handleLogout = async () => {
    try { await authService.logout() } catch { /* ignore */ }
    logout()
  }

  const initials = user?.name
    ?.split(' ')
    .slice(0, 2)
    .map(n => n[0]?.toUpperCase())
    .join('') ?? '?'

  return (
    <aside
      className="w-64 bg-foreground flex flex-col min-h-screen relative overflow-hidden bg-dot-pattern"
      data-testid="sidebar"
    >
      {/* ambient glow */}
      <div className="absolute top-0 right-0 w-56 h-56 bg-accent/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-40 h-40 bg-accent-secondary/5 rounded-full blur-[80px] pointer-events-none" />

      {/* Logo */}
      <div className="px-5 pt-6 pb-5 relative">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent to-accent-secondary flex items-center justify-center shadow-accent flex-shrink-0">
            <BookOpen size={17} className="text-white" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-[1.05rem] text-white leading-tight tracking-wide">
              Biblioteca
            </h1>
            <p className="font-mono text-[9px] text-white/30 uppercase tracking-[0.2em]">Online</p>
          </div>
        </div>
      </div>

      {/* User card */}
      <div className="mx-4 mb-5 rounded-xl bg-white/5 border border-white/5 px-4 py-3 relative">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative flex-shrink-0">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent to-accent-secondary flex items-center justify-center text-white text-xs font-semibold">
              {initials}
            </div>
            <span
              className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-green-400 border-2 border-foreground animate-pulse-dot"
              aria-hidden="true"
            />
          </div>
          <div className="min-w-0">
            <p className="text-white/90 text-sm font-medium truncate">{user?.name}</p>
            <p className="text-white/35 text-[11px] truncate font-mono">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-0.5 relative" aria-label="Navegação principal">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            data-testid={`nav-${to.replace('/', '')}`}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200',
                isActive
                  ? 'bg-gradient-to-r from-accent to-accent-secondary text-white shadow-accent'
                  : 'text-white/55 hover:text-white/90 hover:bg-white/6'
              )
            }
          >
            <Icon size={16} aria-hidden="true" />
            <span className="font-medium">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-3 pt-2 relative">
        <div className="border-t border-white/8 pt-2">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 w-full rounded-xl text-sm text-white/45 hover:text-white/80 hover:bg-white/6 transition-all duration-200"
            data-testid="btn-logout"
          >
            <LogOut size={16} aria-hidden="true" />
            <span className="font-medium">Sair</span>
          </button>
        </div>
      </div>
    </aside>
  )
}
