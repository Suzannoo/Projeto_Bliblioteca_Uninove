import api from '@/lib/axios'
import type { Category, CreateCategoryDTO, UpdateCategoryDTO } from '@/types/category'

export const categoryService = {
  async list(): Promise<Category[]> {
    const { data } = await api.get<{ data: Category[] }>('/v1/categories')
    return data.data
  },

  async create(payload: CreateCategoryDTO): Promise<Category> {
    const { data } = await api.post<{ data: Category }>('/v1/categories', payload)
    return data.data
  },

  async update(id: number, payload: UpdateCategoryDTO): Promise<Category> {
    const { data } = await api.put<{ data: Category }>(`/v1/categories/${id}`, payload)
    return data.data
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/v1/categories/${id}`)
  },
}
