# 0001 — Design Técnico: Auth e Gerenciamento de Usuários

## 1. Resumo do Design

**Backend:** Migration altera tabela `users` adicionando `role`, `cpf`, `phone`,
`consent_at`, `deleted_at`. `AuthController` (login/logout/me) + `UserController`
(CRUD). `UserPolicy` controla acesso por role. `UserService` encapsula lógica de
negócio. Sanctum tokens.

**Frontend:** Zustand store para estado de auth. Axios instance com interceptor de
token. `LoginPage` pública. `AppLayout` com sidebar. `UsersPage` com tabela paginada
e `UserFormModal`. `ProtectedRoute` redireciona não autenticados.

## 2. Alternativas Consideradas

| Decisão | Alternativa descartada | Motivo |
|---------|----------------------|--------|
| Sanctum token stateless | Session-based (cookie) | SPA desacoplada; token mais simples para axios |
| Soft delete + anonimização | Hard delete | LGPD: retenção + direito ao esquecimento |
| UserPolicy (Gate/Policy) | Middleware de role | Policies acopladas ao Model, mais testáveis |
| Enum PHP nativo (string) | Tabela `roles` | 3 roles fixos, não justifica tabela separada |
| Zustand para auth state | React Context | Zustand mais simples, acesso fora de componentes |

## 3. Banco de Dados

### Migration: `alter_users_table_add_fields`
```sql
ALTER TABLE users
  ADD COLUMN role       VARCHAR(20)  NOT NULL DEFAULT 'leitor',
  ADD COLUMN cpf        VARCHAR(11)  NULL UNIQUE,
  ADD COLUMN phone      VARCHAR(20)  NULL,
  ADD COLUMN consent_at TIMESTAMP    NULL,
  ADD COLUMN deleted_at TIMESTAMP    NULL;
```

### Migration: `create_personal_access_tokens_table` (Sanctum padrão)

## 4. Arquivos Backend

```
app/
  Http/
    Controllers/
      AuthController.php          login(), logout(), me()
      UserController.php          index(), show(), store(), update(), destroy()
    Requests/
      LoginRequest.php            email, password
      StoreUserRequest.php        valida campos + autorização por role
      UpdateUserRequest.php       campos opcionais + password nullable
  Models/
    User.php                      + role, cpf, phone, consent_at, SoftDeletes, HasApiTokens
  Policies/
    UserPolicy.php                viewAny, view, create, update, delete
  Services/
    UserService.php               createUser(), updateUser(), deleteUser() (anonimiza)
  Providers/
    AppServiceProvider.php        registra UserPolicy
database/
  migrations/
    2026_05_28_000001_create_users_table.php
    2026_05_28_000002_create_personal_access_tokens_table.php
    2026_05_28_000003_create_cache_table.php
  factories/
    UserFactory.php               states: admin(), librarian(), reader()
  seeders/
    UserSeeder.php                admin fixo + 3 bibliotecários + 20 leitores fake
    DatabaseSeeder.php            chama UserSeeder
routes/
  api.php                         descomenta/adiciona rotas auth + users
```

## 5. Arquivos Frontend

```
src/
  types/
    user.ts                       User, UserRole, CreateUserDTO, UpdateUserDTO
    auth.ts                       LoginCredentials, AuthResponse, AuthUser
  lib/
    axios.ts                      instância com baseURL + interceptor Bearer token
  stores/
    authStore.ts                  user, token, login(), logout(), isAuthenticated
  services/
    authService.ts                login(), logout(), me()
    userService.ts                list(), get(), create(), update(), remove()
  pages/
    LoginPage.tsx                 formulário + lógica de auth
    users/
      UsersPage.tsx               tabela + filtro + paginação
      UserFormModal.tsx           modal create/edit (React Hook Form)
  components/
    layout/
      AppLayout.tsx               sidebar + header + outlet
      Sidebar.tsx                 navegação por role
    ProtectedRoute.tsx            redireciona se não autenticado
    ui/
      RoleBadge.tsx               badge colorido por role
  App.tsx                         BrowserRouter + routes
```

## 6. Contrato API

### POST /api/auth/login
```json
// Request
{ "email": "admin@biblioteca.local", "password": "admin" }

// Response 200
{
  "data": {
    "token": "1|abc...",
    "user": { "id": 1, "name": "Admin", "email": "...", "role": "admin" }
  }
}

// Response 401
{ "type": "/errors/auth", "title": "Unauthorized", "status": 401,
  "detail": "Credenciais inválidas" }
```

### GET /api/v1/users?page=1&per_page=15&role=leitor
```json
{
  "data": [
    { "id": 2, "name": "João", "email": "joao@x.com", "role": "leitor",
      "cpf": "***.***.***-**", "phone": "(11) 99999-9999", "created_at": "..." }
  ],
  "meta": { "pagination": { "page": 1, "per_page": 15, "total": 20, "last_page": 2 } }
}
```

### POST /api/v1/users
```json
// Request
{ "name": "Maria", "email": "maria@x.com", "password": "senha123",
  "role": "leitor", "cpf": "12345678901", "phone": "11999999999" }

// Response 201
{ "data": { "id": 3, ... } }
```

## 7. Autorização (UserPolicy)

| Método | admin | bibliotecario | leitor |
|--------|-------|--------------|--------|
| viewAny | ✅ | ✅ | ❌ |
| view | ✅ | ✅ (só leitor) | ❌ |
| create | ✅ | ✅ (só leitor) | ❌ |
| update | ✅ | ✅ (só leitor, sem alterar role) | ❌ |
| delete | ✅ (não self) | ❌ | ❌ |

## 8. Frontend — Fluxo de Auth

```
Usuário acessa rota protegida
  → ProtectedRoute verifica authStore.isAuthenticated
  → Não autenticado: redirect /login
  → Autenticado: renderiza AppLayout + Outlet

Login bem-sucedido:
  → authService.login() chama POST /api/auth/login
  → authStore.login(token, user) salva no Zustand + localStorage
  → Axios interceptor adiciona Bearer token em todas requests
  → Navigate para /

Logout:
  → authService.logout() chama POST /api/auth/logout
  → authStore.logout() limpa Zustand + localStorage
  → Navigate para /login
```

## 9. Decisões de Implementação

- CPF exibido mascarado no frontend (***.***.***-**), armazenado como 11 dígitos
- Token persiste em `localStorage` (suficiente para SPA interna sem SSR)
- `UserService.deleteUser()` anonimiza: name→"Usuário Removido", email→hash, cpf/phone→null
- Senha do admin seed: `admin` — documentada como dev-only
- `per_page` default 15; máximo 100

## 10. Testes Planejados (detalhes em 05-test-report.md)

**Backend integração:** login (sucesso/falha), CRUD por role, soft delete + anonimização, RN-005 (admin não se exclui)
**Frontend componente:** LoginPage (estados: idle/loading/error), UsersPage (loading/lista/vazia), UserFormModal (create/edit/validation)
**E2E:** login → lista usuários → criar leitor → editar → excluir
