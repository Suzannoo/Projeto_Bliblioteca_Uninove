import { useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { BookOpen, Loader2, ArrowRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/stores/authStore'
import { authService } from '@/services/authService'

const easeOut = [0.16, 1, 0.3, 1] as const

export function LoginPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const login = useAuthStore((s) => s.login)
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  if (isAuthenticated) return <Navigate to="/usuarios" replace />

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const res = await authService.login({ email, password })
      login(res.data.token, res.data.user)
      navigate('/usuarios', { replace: true })
    } catch {
      setError('E-mail ou senha inválidos.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden"
      data-testid="login-page"
    >
      {/* background glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-accent-secondary/4 rounded-full blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: easeOut }}
        className="w-full max-w-sm relative"
      >
        <div className="bg-card rounded-2xl shadow-xl border border-border p-8">
          {/* logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-accent to-accent-secondary shadow-accent mb-5">
              <BookOpen className="text-white" size={24} aria-hidden="true" />
            </div>
            <h1 className="font-display text-[1.9rem] text-foreground tracking-tight leading-tight">
              Biblioteca
            </h1>
            <p className="text-muted-foreground text-sm mt-1.5">
              Faça login para continuar
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate data-testid="login-form">
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-foreground mb-1.5"
                >
                  E-mail
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 h-12 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/50 transition-all bg-transparent placeholder:text-muted-foreground/50"
                  placeholder="seu@email.com"
                  data-testid="input-email"
                  aria-describedby={error ? 'login-error' : undefined}
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-foreground mb-1.5"
                >
                  Senha
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 h-12 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/50 transition-all bg-transparent placeholder:text-muted-foreground/50"
                  placeholder="••••••••"
                  data-testid="input-password"
                />
              </div>

              {error && (
                <p
                  id="login-error"
                  role="alert"
                  className="text-sm text-red-600 bg-red-50 border border-red-100 px-4 py-2.5 rounded-xl"
                  data-testid="login-error"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="group w-full inline-flex items-center justify-center gap-2 h-12 rounded-xl bg-gradient-to-r from-accent to-accent-secondary text-white text-sm font-medium shadow-sm hover:shadow-accent hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none transition-all duration-200 mt-2"
                data-testid="btn-login"
              >
                {loading ? (
                  <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                ) : (
                  <>
                    Entrar
                    <ArrowRight
                      size={15}
                      className="group-hover:translate-x-1 transition-transform duration-200"
                      aria-hidden="true"
                    />
                  </>
                )}
                {loading && 'Entrando...'}
              </button>
            </div>
          </form>
        </div>

        <p className="text-center mt-4 font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground/50">
          Sistema de Gestão de Biblioteca
        </p>
      </motion.div>
    </div>
  )
}
