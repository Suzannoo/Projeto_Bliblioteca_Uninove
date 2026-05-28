export interface DashboardCards {
  total_books_quantity: number
  total_readers: number
  active_loans: number
  overdue_loans: number
}

export interface LoanByMonth {
  month: string
  count: number
}

export interface TopBook {
  id: number
  title: string
  author: string
  loans_count: number
}

export interface OverdueReader {
  loan_id: number
  reader_name: string
  reader_email: string
  book_title: string
  due_date: string
  days_overdue: number
}

export interface DashboardData {
  cards: DashboardCards
  loans_by_month: LoanByMonth[]
  top_books: TopBook[]
  overdue_readers: OverdueReader[]
}
