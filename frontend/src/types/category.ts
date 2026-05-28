export interface Category {
  id: number
  name: string
  books_count?: number
  created_at: string
  updated_at: string
}

export interface CreateCategoryDTO { name: string }
export interface UpdateCategoryDTO { name: string }
