import api from '@/lib/axios'
import type { CreateUserDTO, PaginatedUsers, UpdateUserDTO, User, UserRole } from '@/types/user'

export const userService = {
  async list(params?: { page?: number; per_page?: number; role?: UserRole }): Promise<PaginatedUsers> {
    const { data } = await api.get<PaginatedUsers>('/v1/users', { params })
    return data
  },

  async get(id: number): Promise<User> {
    const { data } = await api.get<{ data: User }>(`/v1/users/${id}`)
    return data.data
  },

  async create(payload: CreateUserDTO): Promise<User> {
    const { data } = await api.post<{ data: User }>('/v1/users', payload)
    return data.data
  },

  async update(id: number, payload: UpdateUserDTO): Promise<User> {
    const { data } = await api.put<{ data: User }>(`/v1/users/${id}`, payload)
    return data.data
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/v1/users/${id}`)
  },
}
