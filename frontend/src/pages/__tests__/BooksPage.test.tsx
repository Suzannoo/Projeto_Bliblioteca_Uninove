import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { vi, describe, it, expect, beforeEach } from 'vitest'
import { BooksPage } from '../books/BooksPage'
import { bookService } from '@/services/bookService'
import { categoryService } from '@/services/categoryService'
import type { PaginatedBooks } from '@/types/book'

vi.mock('@/services/bookService')
vi.mock('@/services/categoryService')

const mockBooks: PaginatedBooks = {
  data: [
    { id: 1, title: 'Dom Quixote', author: 'Cervantes', quantity: 3,
      category_id: 1, category: { id: 1, name: 'Romance', created_at: '', updated_at: '' },
      created_at: '', updated_at: '' },
    { id: 2, title: 'Livro Sem Estoque', author: 'Autor', quantity: 0,
      category_id: 1, category: { id: 1, name: 'Romance', created_at: '', updated_at: '' },
      created_at: '', updated_at: '' },
  ],
  meta: { pagination: { page: 1, per_page: 15, total: 2, last_page: 1 } },
}

const renderPage = () => render(<MemoryRouter><BooksPage /></MemoryRouter>)

describe('BooksPage', () => {
  beforeEach(() => {
    vi.mocked(categoryService.list).mockResolvedValue([])
  })

  it('shows loading state initially', () => {
    vi.mocked(bookService.list).mockImplementation(() => new Promise(() => {}))
    renderPage()
    expect(screen.getByTestId('loading-state')).toBeInTheDocument()
  })

  it('renders book list after load', async () => {
    vi.mocked(bookService.list).mockResolvedValue(mockBooks)
    renderPage()
    await waitFor(() => screen.getByTestId('books-table-container'))
    expect(screen.getByText('Dom Quixote')).toBeInTheDocument()
    expect(screen.getByText('Cervantes')).toBeInTheDocument()
  })

  it('shows green badge for available book', async () => {
    vi.mocked(bookService.list).mockResolvedValue(mockBooks)
    renderPage()
    await waitFor(() => screen.getByTestId('books-table-container'))
    const badges = screen.getAllByTestId('quantity-badge')
    expect(badges[0]).toHaveClass('bg-emerald-50')
    expect(badges[1]).toHaveClass('bg-red-50')
  })

  it('shows empty state when no books', async () => {
    vi.mocked(bookService.list).mockResolvedValue({
      data: [], meta: { pagination: { page: 1, per_page: 15, total: 0, last_page: 1 } },
    })
    renderPage()
    await waitFor(() => screen.getByTestId('empty-state'))
    expect(screen.getByTestId('empty-state')).toBeInTheDocument()
  })

  it('shows error state on fetch failure', async () => {
    vi.mocked(bookService.list).mockRejectedValue(new Error('net'))
    renderPage()
    await waitFor(() => screen.getByTestId('error-state'))
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it('table has accessible name', async () => {
    vi.mocked(bookService.list).mockResolvedValue(mockBooks)
    renderPage()
    await waitFor(() => screen.getByRole('table'))
    expect(screen.getByRole('table')).toHaveAccessibleName('Lista de livros')
  })
})
