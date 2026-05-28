import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { vi, describe, it, expect, beforeEach } from 'vitest'
import { LoansPage } from '../loans/LoansPage'
import { loanService } from '@/services/loanService'
import type { PaginatedLoans } from '@/types/loan'

vi.mock('@/services/loanService')

const mockLoans: PaginatedLoans = {
  data: [
    { id: 1, user_id: 2, book_id: 3,
      user: { id: 2, name: 'João Leitor', email: 'j@test.com', role: 'leitor', cpf: null, phone: null, consent_at: null, created_at: '', updated_at: '' },
      book: { id: 3, title: 'Dom Quixote', author: 'Cervantes', quantity: 2, category_id: 1, category: { id: 1, name: 'Romance', created_at: '', updated_at: '' }, created_at: '', updated_at: '' },
      borrowed_at: '2026-05-01T10:00:00Z',
      due_date: '2026-06-11T00:00:00Z',
      returned_at: null,
      status: 'active',
      created_at: '', updated_at: '' },
    { id: 2, user_id: 3, book_id: 4,
      user: { id: 3, name: 'Maria Leitora', email: 'm@test.com', role: 'leitor', cpf: null, phone: null, consent_at: null, created_at: '', updated_at: '' },
      book: { id: 4, title: 'Atrasado', author: 'Autor', quantity: 0, category_id: 1, category: { id: 1, name: 'Romance', created_at: '', updated_at: '' }, created_at: '', updated_at: '' },
      borrowed_at: '2026-04-01T10:00:00Z',
      due_date: '2026-04-15T00:00:00Z',
      returned_at: null,
      status: 'overdue',
      created_at: '', updated_at: '' },
    { id: 3, user_id: 2, book_id: 5,
      user: { id: 2, name: 'João Leitor', email: 'j@test.com', role: 'leitor', cpf: null, phone: null, consent_at: null, created_at: '', updated_at: '' },
      book: { id: 5, title: 'Devolvido', author: 'Outro', quantity: 1, category_id: 1, category: { id: 1, name: 'Romance', created_at: '', updated_at: '' }, created_at: '', updated_at: '' },
      borrowed_at: '2026-03-01T10:00:00Z',
      due_date: '2026-03-15T00:00:00Z',
      returned_at: '2026-03-14T10:00:00Z',
      status: 'returned',
      created_at: '', updated_at: '' },
  ],
  meta: { pagination: { page: 1, per_page: 15, total: 3, last_page: 1 } },
}

const renderPage = () => render(<MemoryRouter><LoansPage /></MemoryRouter>)

describe('LoansPage', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('shows loading state initially', () => {
    vi.mocked(loanService.list).mockImplementation(() => new Promise(() => {}))
    renderPage()
    expect(screen.getByTestId('loading-state')).toBeInTheDocument()
  })

  it('renders loan list after load', async () => {
    vi.mocked(loanService.list).mockResolvedValue(mockLoans)
    renderPage()
    await waitFor(() => screen.getByTestId('loans-table-container'))
    expect(screen.getByTestId('loan-row-1')).toBeInTheDocument()
    expect(screen.getByText('Dom Quixote')).toBeInTheDocument()
  })

  it('shows correct status badges', async () => {
    vi.mocked(loanService.list).mockResolvedValue(mockLoans)
    renderPage()
    await waitFor(() => screen.getByTestId('loans-table-container'))
    const badges = screen.getAllByTestId('loan-status-badge')
    expect(badges[0]).toHaveTextContent('Ativo')
    expect(badges[1]).toHaveTextContent('Em atraso')
    expect(badges[2]).toHaveTextContent('Devolvido')
  })

  it('shows return button only for non-returned loans', async () => {
    vi.mocked(loanService.list).mockResolvedValue(mockLoans)
    renderPage()
    await waitFor(() => screen.getByTestId('loans-table-container'))
    expect(screen.getByTestId('btn-return-1')).toBeInTheDocument()
    expect(screen.getByTestId('btn-return-2')).toBeInTheDocument()
    expect(screen.queryByTestId('btn-return-3')).not.toBeInTheDocument()
  })

  it('shows empty state when no loans', async () => {
    vi.mocked(loanService.list).mockResolvedValue({
      data: [], meta: { pagination: { page: 1, per_page: 15, total: 0, last_page: 1 } },
    })
    renderPage()
    await waitFor(() => screen.getByTestId('empty-state'))
    expect(screen.getByTestId('empty-state')).toBeInTheDocument()
  })

  it('shows error state on failure', async () => {
    vi.mocked(loanService.list).mockRejectedValue(new Error('net'))
    renderPage()
    await waitFor(() => screen.getByTestId('error-state'))
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it('table has accessible name', async () => {
    vi.mocked(loanService.list).mockResolvedValue(mockLoans)
    renderPage()
    await waitFor(() => screen.getByRole('table'))
    expect(screen.getByRole('table')).toHaveAccessibleName('Lista de empréstimos')
  })
})
