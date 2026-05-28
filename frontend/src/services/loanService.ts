import api from '@/lib/axios'
import type { BookLoan, CreateLoanDTO, LoanStatus, PaginatedLoans } from '@/types/loan'

export const loanService = {
  async list(params?: { page?: number; per_page?: number; status?: LoanStatus; user_id?: number }): Promise<PaginatedLoans> {
    const { data } = await api.get<PaginatedLoans>('/v1/loans', { params })
    return data
  },

  async create(payload: CreateLoanDTO): Promise<BookLoan> {
    const { data } = await api.post<{ data: BookLoan }>('/v1/loans', payload)
    return data.data
  },

  async returnLoan(id: number): Promise<BookLoan> {
    const { data } = await api.post<{ data: BookLoan }>(`/v1/loans/${id}/return`)
    return data.data
  },
}
