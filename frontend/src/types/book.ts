import type { Category } from './category'

export interface Book {
  id: number
  title: string
  author: string
  quantity: number
  category_id: number
  category: Category
  created_at: string
  updated_at: string
}

export interface CreateBookDTO {
  title: string
  author: string
  quantity: number
  category_id: number
}

export interface UpdateBookDTO {
  title?: string
  author?: string
  quantity?: number
  category_id?: number
}

export interface PaginatedBooks {
  data: Book[]
  meta: { pagination: { page: number; per_page: number; total: number; last_page: number } }
}
