import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { AppLayout } from '@/components/layout/AppLayout'
import { LoginPage } from '@/pages/LoginPage'
import { UsersPage } from '@/pages/users/UsersPage'
import { BooksPage } from '@/pages/books/BooksPage'
import { CategoriesPage } from '@/pages/categories/CategoriesPage'
import { LoansPage } from '@/pages/loans/LoansPage'
import { DashboardPage } from '@/pages/dashboard/DashboardPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard"   element={<DashboardPage />} />
            <Route path="/usuarios"   element={<UsersPage />} />
            <Route path="/livros"     element={<BooksPage />} />
            <Route path="/categorias"  element={<CategoriesPage />} />
            <Route path="/emprestimos" element={<LoansPage />} />
            <Route index element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
