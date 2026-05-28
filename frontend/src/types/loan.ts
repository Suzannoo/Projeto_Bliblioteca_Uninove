import type { Book } from './book'
import type { User } from './user'

export type LoanStatus = 'active' | 'overdue' | 'returned'

export interface BookLoan {
  id: number
  user_id: number
  book_id: number
  user: User
  book: Book
  borrowed_at: string
  due_date: string
  returned_at: string | null
  status: LoanStatus
  created_at: string
  updated_at: string
}

export interface CreateLoanDTO {
  user_id: number
  book_id: number
}

export interface PaginatedLoans {
  data: BookLoan[]
  meta: { pagination: { page: number; per_page: number; total: number; last_page: number } }
}
