import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { vi, describe, it, expect, beforeEach } from 'vitest'
import { LoginPage } from '../LoginPage'
import { authService } from '@/services/authService'

vi.mock('@/services/authService')
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return { ...actual, useNavigate: () => vi.fn() }
})
vi.mock('@/stores/authStore', () => ({
  useAuthStore: (selector: (s: unknown) => unknown) => {
    const state = { isAuthenticated: false, login: vi.fn() }
    return selector(state)
  },
}))

const renderLogin = () =>
  render(<MemoryRouter><LoginPage /></MemoryRouter>)

describe('LoginPage', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('renders form fields and submit button', () => {
    renderLogin()
    expect(screen.getByTestId('input-email')).toBeInTheDocument()
    expect(screen.getByTestId('input-password')).toBeInTheDocument()
    expect(screen.getByTestId('btn-login')).toBeInTheDocument()
  })

  it('shows loading state while submitting', async () => {
    vi.mocked(authService.login).mockImplementation(
      () => new Promise(() => {}),
    )
    renderLogin()
    fireEvent.change(screen.getByTestId('input-email'), { target: { value: 'a@b.com' } })
    fireEvent.change(screen.getByTestId('input-password'), { target: { value: 'pass' } })
    fireEvent.click(screen.getByTestId('btn-login'))

    await waitFor(() =>
      expect(screen.getByTestId('btn-login')).toHaveTextContent('Entrando...'),
    )
  })

  it('shows error on login failure', async () => {
    vi.mocked(authService.login).mockRejectedValue(new Error('401'))
    renderLogin()
    fireEvent.change(screen.getByTestId('input-email'), { target: { value: 'bad@email.com' } })
    fireEvent.change(screen.getByTestId('input-password'), { target: { value: 'wrong' } })
    fireEvent.click(screen.getByTestId('btn-login'))

    await waitFor(() =>
      expect(screen.getByTestId('login-error')).toBeInTheDocument(),
    )
    expect(screen.getByTestId('login-error')).toHaveTextContent('inválidos')
  })

  it('error element has role=alert for a11y', async () => {
    vi.mocked(authService.login).mockRejectedValue(new Error('401'))
    renderLogin()
    fireEvent.change(screen.getByTestId('input-email'), { target: { value: 'x@x.com' } })
    fireEvent.change(screen.getByTestId('input-password'), { target: { value: 'x' } })
    fireEvent.click(screen.getByTestId('btn-login'))

    await waitFor(() => screen.getByRole('alert'))
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })
})
