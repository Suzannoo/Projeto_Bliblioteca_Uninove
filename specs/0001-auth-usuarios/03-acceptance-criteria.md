# 0001 — Critérios de Aceitação

## AC-001: Login com sucesso
**Dado** credenciais válidas (admin@biblioteca.local / admin)
**Quando** POST /api/auth/login
**Então** status 200, body com `data.token` e `data.user.role = "admin"`, frontend redireciona para `/`

## AC-002: Login com credenciais inválidas
**Dado** senha errada
**Quando** POST /api/auth/login
**Então** status 401, mensagem genérica sem revelar qual campo falhou

## AC-003: Rate limit no login
**Dado** 6 tentativas em 1 minuto no mesmo IP
**Quando** 6ª requisição
**Então** status 429

## AC-004: Admin cria usuário com qualquer role
**Dado** admin autenticado
**Quando** POST /api/v1/users com role=bibliotecario
**Então** status 201, usuário criado no banco

## AC-005: Bibliotecario só cria leitor
**Dado** bibliotecario autenticado
**Quando** POST /api/v1/users com role=admin
**Então** status 403

## AC-006: Admin exclui usuário (soft delete + anonimização)
**Dado** admin autenticado, usuário existente
**Quando** DELETE /api/v1/users/{id}
**Então** status 204; `deleted_at` preenchido; `name = "Usuário Removido"`, `email = hash`, `cpf = null`, `phone = null`

## AC-007: Admin não pode excluir a si mesmo
**Dado** admin autenticado
**Quando** DELETE /api/v1/users/{id_do_proprio_admin}
**Então** status 403

## AC-008: Logout revoga token
**Dado** token válido
**Quando** POST /api/auth/logout
**Então** status 204; token revogado no banco (Sanctum); requisição subsequente com mesmo token retorna 401

## AC-009: Rota protegida sem token
**Dado** request sem Authorization header
**Quando** GET /api/v1/users
**Então** status 401

## AC-010: Seed do admin
**Dado** banco vazio
**Quando** php artisan db:seed
**Então** usuário `admin@biblioteca.local` existe com role `admin` e senha `admin`

## AC-011: Frontend — Login page pública
**Dado** usuário não autenticado
**Quando** acessa /
**Então** redirecionado para /login

## AC-012: Frontend — Redirecionamento pós-login
**Dado** usuário na /login
**Quando** login com sucesso
**Então** redirecionado para /usuarios

## AC-013: Frontend — UsersPage mostra ações corretas
**Dado** usuário com role bibliotecario
**Quando** acessa /usuarios
**Então** botão excluir não aparece; só leitores têm botão editar
