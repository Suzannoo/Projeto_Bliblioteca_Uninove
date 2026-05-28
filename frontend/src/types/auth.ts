import type { UserRole } from './user'

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthUser {
  id: number
  name: string
  email: string
  role: UserRole
}

export interface AuthResponse {
  data: {
    token: string
    user: AuthUser
  }
}
