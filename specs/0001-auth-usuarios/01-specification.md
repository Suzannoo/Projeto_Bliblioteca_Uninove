# 0001 — Auth e Gerenciamento de Usuários

## 1. Objetivo
Permitir autenticação de funcionários/leitores no sistema e o gerenciamento completo de
contas por perfil autorizado.

## 2. Atores
| Ator | Descrição |
|------|-----------|
| `admin` | Gerencia todos os usuários (CRUD completo incluindo exclusão) |
| `bibliotecario` | Cadastra e atualiza leitores; não exclui e não gerencia outros funcionários |
| `leitor` | Não acessa o sistema web — é o objeto gerenciado |

## 3. Histórias de Usuário
- **US-001** Como admin, quero fazer login com e-mail e senha para acessar o sistema.
- **US-002** Como admin, quero listar todos os usuários (filtrar por role) para ter visão geral.
- **US-003** Como admin, quero cadastrar usuários (qualquer role) com nome, CPF, telefone, e-mail e senha.
- **US-004** Como admin, quero editar qualquer usuário (inclusive alterar role e redefinir senha).
- **US-005** Como admin, quero excluir (soft delete) qualquer usuário com confirmação.
- **US-006** Como bibliotecario, quero fazer login para acessar o sistema.
- **US-007** Como bibliotecario, quero cadastrar e atualizar leitores (sem excluir, sem alterar roles).
- **US-008** Como usuário autenticado, quero fazer logout para encerrar minha sessão.
- **US-009** Como usuário autenticado, quero ver meu perfil (dados do usuário logado).

## 4. Regras de Negócio
- RN-001: Senha mínima 8 caracteres.
- RN-002: E-mail único por usuário (case-insensitive).
- RN-003: CPF único quando informado; formato: apenas dígitos armazenados (11 chars).
- RN-004: Exclusão é soft delete + anonimização dos dados pessoais (LGPD).
- RN-005: Admin não pode excluir a si mesmo.
- RN-006: Bibliotecario só cria/atualiza usuários com role `leitor`; não pode alterar role.
- RN-007: `consent_at` registrado com timestamp no momento do cadastro.
- RN-008: Seed de desenvolvimento: `admin@biblioteca.local` / `admin` (role admin).

## 5. Campos do Usuário
| Campo | Tipo | Obrigatoriedade | Regras |
|-------|------|----------------|--------|
| name | string | Obrigatório | 2–100 chars |
| email | string | Obrigatório | Único, válido |
| password | string | Obrigatório no create | Mín. 8 chars; omitido no update se em branco |
| role | enum | Obrigatório | admin \| bibliotecario \| leitor |
| cpf | string | Opcional | 11 dígitos; único quando presente |
| phone | string | Opcional | Até 20 chars |
| consent_at | timestamp | Auto | Gerado no create |

## 6. Endpoints API (resumo)
```
POST   /api/auth/login           → retorna token Sanctum
POST   /api/auth/logout          → revoga token (auth:sanctum)
GET    /api/auth/me              → dados do usuário logado (auth:sanctum)

GET    /api/v1/users             → lista paginada (admin|bibliotecario)
POST   /api/v1/users             → cria usuário (admin|bibliotecario*)
GET    /api/v1/users/{id}        → detalhe (admin|bibliotecario)
PUT    /api/v1/users/{id}        → atualiza (admin|bibliotecario*)
DELETE /api/v1/users/{id}        → soft delete + anonimiza (admin)
```
*bibliotecario: apenas leitores

## 7. Tela de Login
- Campos: e-mail, senha
- Botão: Entrar
- Mensagem de erro em credenciais inválidas
- Redirecionamento para dashboard após login (rota raiz `/`)
- Rota: `/login` — pública; redireciona para `/` se já autenticado

## 8. Tela de Usuários
- Tabela paginada: nome, e-mail, role (badge colorido), CPF mascarado, telefone, ações
- Ações admin: Editar + Excluir
- Ações bibliotecario: Editar (apenas leitores)
- Botão "Novo Usuário": abre modal de cadastro
- Modal: formulário com todos os campos; campo role visível apenas para admin
- Filtro por role

## 9. Critérios de Aceitação (resumo — detalhados em 03-acceptance-criteria.md)
- Login retorna token e redireciona corretamente
- Credenciais inválidas: mensagem de erro sem revelar qual campo está errado
- CRUD de usuários funciona conforme permissões por role
- Soft delete + anonimização confirmados no banco
- Seed `admin`/`admin` funciona em `php artisan db:seed`

## 10. Não-funcionais
- Rate limit: 5 req/min em `/api/auth/login` (já na arquitetura)
- LGPD: `consent_at` obrigatório no create; soft delete anonimiza nome, e-mail, cpf, phone

## 11. Dependências
- Nenhuma feature anterior (primeira feature do sistema)
- Sanctum instalado (executado antes desta spec)

## 12. Fora do Escopo
- Recuperação de senha por e-mail (feature futura)
- Autenticação 2FA
- Login social (OAuth)
- Leitor acessa sistema web (v2)

## 13. Interface — Wireframe textual
```
┌─ Login ─────────────────────────────────────────────────────┐
│  📚 Biblioteca Online                                        │
│                                                              │
│  [E-mail                              ]                      │
│  [Senha                               ]                      │
│  [        Entrar        ]                                    │
│  ⚠ Credenciais inválidas (estado de erro)                   │
└──────────────────────────────────────────────────────────────┘

┌─ Usuários ──────────────────────────────────────────────────┐
│  Usuários           [+ Novo Usuário]  [Filtro: Todos ▼]     │
│  ┌──────────┬────────────────┬──────────────┬────────────┐  │
│  │ Nome     │ E-mail         │ Role         │ Ações      │  │
│  ├──────────┼────────────────┼──────────────┼────────────┤  │
│  │ João     │ joao@mail.com  │ 🔵 Leitor    │ ✏ 🗑      │  │
│  └──────────┴────────────────┴──────────────┴────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

## 14. Dúvidas em Aberto
_(nenhuma — requisitos confirmados pelo usuário)_
