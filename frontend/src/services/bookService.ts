import api from '@/lib/axios'
import type { Book, CreateBookDTO, PaginatedBooks, UpdateBookDTO } from '@/types/book'

export const bookService = {
  async list(params?: { page?: number; per_page?: number; category_id?: number; search?: string }): Promise<PaginatedBooks> {
    const { data } = await api.get<PaginatedBooks>('/v1/books', { params })
    return data
  },

  async create(payload: CreateBookDTO): Promise<Book> {
    const { data } = await api.post<{ data: Book }>('/v1/books', payload)
    return data.data
  },

  async update(id: number, payload: UpdateBookDTO): Promise<Book> {
    const { data } = await api.put<{ data: Book }>(`/v1/books/${id}`, payload)
    return data.data
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/v1/books/${id}`)
  },
}
