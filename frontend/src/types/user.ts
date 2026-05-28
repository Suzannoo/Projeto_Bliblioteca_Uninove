export type UserRole = 'admin' | 'bibliotecario' | 'leitor'

export interface User {
  id: number
  name: string
  email: string
  role: UserRole
  cpf: string | null
  phone: string | null
  consent_at: string | null
  created_at: string
  updated_at: string
}

export interface CreateUserDTO {
  name: string
  email: string
  password: string
  role: UserRole
  cpf?: string
  phone?: string
}

export interface UpdateUserDTO {
  name?: string
  email?: string
  password?: string
  role?: UserRole
  cpf?: string | null
  phone?: string | null
}

export interface PaginationMeta {
  page: number
  per_page: number
  total: number
  last_page: number
}

export interface PaginatedUsers {
  data: User[]
  meta: { pagination: PaginationMeta }
}
