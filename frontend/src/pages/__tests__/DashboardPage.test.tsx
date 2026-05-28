import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { vi, describe, it, expect, beforeEach } from 'vitest'
import { DashboardPage } from '../dashboard/DashboardPage'
import { reportService } from '@/services/reportService'
import type { DashboardData } from '@/types/report'

vi.mock('@/services/reportService')

const mockData: DashboardData = {
  cards: { total_books_quantity: 50, total_readers: 20, active_loans: 8, overdue_loans: 2 },
  loans_by_month: [
    { month: '2026-01', count: 5 },
    { month: '2026-02', count: 3 },
    { month: '2026-03', count: 8 },
  ],
  top_books: [
    { id: 1, title: 'Dom Quixote', author: 'Cervantes', loans_count: 12 },
    { id: 2, title: 'Harry Potter', author: 'Rowling', loans_count: 9 },
  ],
  overdue_readers: [
    { loan_id: 1, reader_name: 'João', reader_email: 'joao@test.com',
      book_title: 'Livro X', due_date: '2026-04-01', days_overdue: 5 },
  ],
}

const renderPage = () => render(<MemoryRouter><DashboardPage /></MemoryRouter>)

describe('DashboardPage', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('shows loading state initially', () => {
    vi.mocked(reportService.dashboard).mockImplementation(() => new Promise(() => {}))
    renderPage()
    expect(screen.getByTestId('loading-state')).toBeInTheDocument()
  })

  it('renders 4 stat cards after load', async () => {
    vi.mocked(reportService.dashboard).mockResolvedValue(mockData)
    renderPage()
    await waitFor(() => screen.getByTestId('dashboard-content'))
    expect(screen.getAllByTestId('stat-card')).toHaveLength(4)
  })

  it('stat cards show correct values', async () => {
    vi.mocked(reportService.dashboard).mockResolvedValue(mockData)
    renderPage()
    await waitFor(() => screen.getByTestId('stats-grid'))
    const values = screen.getAllByTestId('stat-value').map(el => el.textContent)
    expect(values).toContain('50')
    expect(values).toContain('20')
    expect(values).toContain('8')
    expect(values).toContain('2')
  })

  it('renders bar chart with data', async () => {
    vi.mocked(reportService.dashboard).mockResolvedValue(mockData)
    renderPage()
    await waitFor(() => screen.getByTestId('bar-chart'))
    expect(screen.getByTestId('bar-chart')).toBeInTheDocument()
  })

  it('renders top books table', async () => {
    vi.mocked(reportService.dashboard).mockResolvedValue(mockData)
    renderPage()
    await waitFor(() => screen.getByTestId('top-books'))
    expect(screen.getByText('Dom Quixote')).toBeInTheDocument()
    expect(screen.getByTestId('top-book-row-0')).toBeInTheDocument()
  })

  it('renders overdue readers table', async () => {
    vi.mocked(reportService.dashboard).mockResolvedValue(mockData)
    renderPage()
    await waitFor(() => screen.getByTestId('overdue-readers'))
    expect(screen.getByTestId(`overdue-row-1`)).toBeInTheDocument()
    expect(screen.getByText('João')).toBeInTheDocument()
  })

  it('shows empty overdue state when none', async () => {
    vi.mocked(reportService.dashboard).mockResolvedValue({ ...mockData, overdue_readers: [] })
    renderPage()
    await waitFor(() => screen.getByTestId('overdue-readers'))
    expect(screen.getByText(/nenhum empréstimo em atraso/i)).toBeInTheDocument()
  })

  it('shows error state on failure', async () => {
    vi.mocked(reportService.dashboard).mockRejectedValue(new Error('net'))
    renderPage()
    await waitFor(() => screen.getByTestId('error-state'))
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })
})
