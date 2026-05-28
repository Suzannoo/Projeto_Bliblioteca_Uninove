import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { vi, describe, it, expect, beforeEach } from 'vitest'
import { UsersPage } from '../users/UsersPage'
import { userService } from '@/services/userService'
import type { PaginatedUsers } from '@/types/user'

vi.mock('@/services/userService')
vi.mock('@/stores/authStore', () => ({
  useAuthStore: (selector: (s: unknown) => unknown) => {
    const state = { user: { id: 1, name: 'Admin', email: 'a@a.com', role: 'admin' } }
    return selector(state)
  },
}))

const mockUsers: PaginatedUsers = {
  data: [
    { id: 2, name: 'João Leitor', email: 'joao@test.com', role: 'leitor',
      cpf: '12345678901', phone: '11999999999', consent_at: null,
      created_at: '2026-01-01', updated_at: '2026-01-01' },
  ],
  meta: { pagination: { page: 1, per_page: 15, total: 1, last_page: 1 } },
}

const renderPage = () => render(<MemoryRouter><UsersPage /></MemoryRouter>)

describe('UsersPage', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('shows loading state initially', () => {
    vi.mocked(userService.list).mockImplementation(() => new Promise(() => {}))
    renderPage()
    expect(screen.getByTestId('loading-state')).toBeInTheDocument()
  })

  it('renders user list after load', async () => {
    vi.mocked(userService.list).mockResolvedValue(mockUsers)
    renderPage()
    await waitFor(() => screen.getByTestId('users-table-container'))
    expect(screen.getByText('João Leitor')).toBeInTheDocument()
    expect(screen.getByTestId('user-row-2')).toBeInTheDocument()
  })

  it('shows empty state when no users', async () => {
    vi.mocked(userService.list).mockResolvedValue({
      data: [],
      meta: { pagination: { page: 1, per_page: 15, total: 0, last_page: 1 } },
    })
    renderPage()
    await waitFor(() => screen.getByTestId('empty-state'))
    expect(screen.getByTestId('empty-state')).toBeInTheDocument()
  })

  it('shows error state on fetch failure', async () => {
    vi.mocked(userService.list).mockRejectedValue(new Error('net error'))
    renderPage()
    await waitFor(() => screen.getByTestId('error-state'))
    expect(screen.getByTestId('error-state')).toBeInTheDocument()
  })

  it('admin sees edit and delete buttons', async () => {
    vi.mocked(userService.list).mockResolvedValue(mockUsers)
    renderPage()
    await waitFor(() => screen.getByTestId('users-table-container'))
    expect(screen.getByTestId('btn-edit-2')).toBeInTheDocument()
    expect(screen.getByTestId('btn-delete-2')).toBeInTheDocument()
  })

  it('table has accessible caption and headers', async () => {
    vi.mocked(userService.list).mockResolvedValue(mockUsers)
    renderPage()
    await waitFor(() => screen.getByRole('table'))
    expect(screen.getByRole('table')).toHaveAccessibleName('Lista de usuários')
  })
})
