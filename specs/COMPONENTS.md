# Componentes Reutilizáveis

> Antes de criar componente novo, procure aqui. Se criou reutilizável, registre.

## Frontend

| Nome | Caminho | Propósito | Props principais | Usado em |
|------|---------|-----------|-----------------|----------|
| `PageHeader` | `src/components/ui/PageHeader.tsx` | Header de página: badge monospace + título Calistoga + slot de ações | `badge`, `title`, `actions?` | Todas as páginas (Books, Users, Loans, Categories, Dashboard) |
| `RoleBadge` | `src/components/ui/RoleBadge.tsx` | Badge colorido por role | `role: UserRole` | UsersPage, UserFormModal |
| `StatCard` | `src/components/ui/StatCard.tsx` | Card de métrica com ícone gradient | `title`, `value`, `icon`, `color`, `subtitle?` | DashboardPage |
| `BarChart` | `src/components/ui/BarChart.tsx` | Gráfico de barras com gradient | `data: BarData[]`, `title` | DashboardPage |
| `LoanStatusBadge` | `src/components/ui/LoanStatusBadge.tsx` | Badge de status de empréstimo | `status: LoanStatus` | LoansPage, DashboardPage |
| `QuantityBadge` | `src/components/ui/QuantityBadge.tsx` | Badge de quantidade disponível | `quantity: number` | BooksPage |
| `AppLayout` | `src/components/layout/AppLayout.tsx` | Layout com sidebar + outlet | — | Todas as páginas protegidas |
| `Sidebar` | `src/components/layout/Sidebar.tsx` | Navegação lateral + logout | — | AppLayout |
| `ProtectedRoute` | `src/components/ProtectedRoute.tsx` | Guard de rota autenticada | — | App.tsx |

## Backend (Services / Utilitários compartilhados)

| Nome | Caminho | Propósito | Assinatura |
|------|---------|-----------|-----------|
| `UserService` | `app/Services/UserService.php` | CRUD de usuários + anonimização | `list(filters, perPage)`, `create(data)`, `update(user, data)`, `delete(user)` |

## Hooks / Composables

| Nome | Caminho | Propósito |
|------|---------|-----------|
| `useAuthStore` | `src/stores/authStore.ts` | Estado global de auth (Zustand) |
