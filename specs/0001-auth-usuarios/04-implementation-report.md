# 0001 — Relatório de Implementação

## Status: ✅ Completo

## Arquivos Backend criados/modificados

| Arquivo | Tipo |
|---------|------|
| `database/migrations/2026_05_28_000001_create_users_table.php` | Novo |
| `database/migrations/2026_05_28_000002_create_personal_access_tokens_table.php` | Novo |
| `database/factories/UserFactory.php` | Novo |
| `database/seeders/UserSeeder.php` | Novo |
| `database/seeders/DatabaseSeeder.php` | Modificado |
| `app/Models/User.php` | Modificado |
| `app/Policies/UserPolicy.php` | Novo |
| `app/Services/UserService.php` | Novo |
| `app/Http/Controllers/AuthController.php` | Novo |
| `app/Http/Controllers/UserController.php` | Novo |
| `app/Http/Controllers/Controller.php` | Novo |
| `app/Http/Requests/LoginRequest.php` | Novo |
| `app/Http/Requests/StoreUserRequest.php` | Novo |
| `app/Http/Requests/UpdateUserRequest.php` | Novo |
| `app/Providers/AppServiceProvider.php` | Modificado |
| `routes/api.php` | Modificado |
| `bootstrap/app.php` | Modificado |
| `entrypoint.sh` | Modificado |

## Arquivos Frontend criados/modificados

| Arquivo | Tipo |
|---------|------|
| `src/types/user.ts` | Novo |
| `src/types/auth.ts` | Novo |
| `src/lib/axios.ts` | Novo |
| `src/stores/authStore.ts` | Novo |
| `src/services/authService.ts` | Novo |
| `src/services/userService.ts` | Novo |
| `src/components/ProtectedRoute.tsx` | Novo |
| `src/components/ui/RoleBadge.tsx` | Novo |
| `src/components/layout/Sidebar.tsx` | Novo |
| `src/components/layout/AppLayout.tsx` | Novo |
| `src/pages/LoginPage.tsx` | Novo |
| `src/pages/users/UsersPage.tsx` | Novo |
| `src/pages/users/UserFormModal.tsx` | Novo |
| `src/App.tsx` | Substituído |

## Decisões técnicas tomadas

- `Auth::attempt()` substituído por verificação manual com `Hash::check()` — evita sessão em API token-based
- Laravel 11 `DotEnv::createMutable()` sobrescreve OS env — entrypoint sincroniza vars críticas para `/app/.env`
- `bootstrap/app.php` adicionado ao bind mount do docker-compose (não estava antes)
- `Controller.php` base criado com `AuthorizesRequests` trait — Laravel 11 não inclui por padrão

## Bugs encontrados e corrigidos durante implementação

1. `package-lock.json` faltando → gerado com `npm install --package-lock-only`
2. `maildev` sem healthcheck → adicionado healthcheck em `/healthz`
3. `entrypoint.sh` usava `migrate:status` para aguardar DB → substituído por `db:show`
4. Bind mount `./backend/app:/app/app` sobrescrevia `Providers/`, `Models/` → copiado do image
5. `APP_KEY` com inline comment era parseado como valor pelo Docker → movido para linha separada
6. `bootstrap/app.php` não registrava `routes/api.php` → adicionado `api:` no `withRouting()`
7. `CACHE_DRIVER` → `CACHE_STORE` em Laravel 11 (nome da env var mudou)
8. `DB_CONNECTION=sqlite` no container `.env` sobrescrevia pgsql → entrypoint sincroniza
9. `Auth::attempt()` tentava criar sessão → substituído por verificação manual
10. `UserPolicy::authorize()` não disponível → `Controller` precisava de `AuthorizesRequests` trait
11. `fake()->unique()->numerify()` não garante unicidade cross-factory → substituído por `random_int()`
