# Memory — Suzzy Biblioteca

## Stack Atual

| Camada | Tecnologia | Versão |
|--------|-----------|--------|
| Backend | Laravel | 11.x |
| Runtime Backend | PHP | 8.3 |
| Frontend | React | 18.x |
| Linguagem Frontend | TypeScript | 5.x |
| Build Frontend | Vite | 5.x |
| Banco de Dados | PostgreSQL | 16.x |
| Cache / Fila | Redis | 7.2 |
| Auth | Laravel Sanctum | 4.x |
| UI Components | shadcn/ui + Tailwind CSS | latest |

## Decisões Arquiteturais

- [2026-05-28] [Arquiteto] Monolito modular (não microserviços) — Motivo: sistema de biblioteca pequeno/médio porte, CRUD + relatórios, equipe pequena; microserviços adicionariam complexidade sem benefício mensurável.
- [2026-05-28] [Arquiteto] Laravel 11 como backend — Motivo: maduro para CRUD, Eloquent ORM, migrations, seeders e Sanctum nativos; produtividade superior para o escopo.
- [2026-05-28] [Arquiteto] React 18 + TypeScript como frontend SPA — Motivo: ecossistema amplo, TypeScript previne bugs, responsivo para acesso mobile via browser.
- [2026-05-28] [Arquiteto] PostgreSQL 16 como banco relacional — Motivo: queries analíticas superiores para relatórios, JSONB para extensões futuras.
- [2026-05-28] [Arquiteto] Redis 7 para cache e filas — Motivo: relatórios com cache TTL 1h + notificações de prazo assíncronas sem polling no banco.
- [2026-05-28] [Arquiteto] shadcn/ui + Tailwind CSS — Motivo: componentes acessíveis (Radix UI base), sem lock-in de vendor, menor bundle vs MUI.
- [2026-05-28] [Arquiteto] Sanctum token stateless para SPA — Motivo: OAuth2 overkill para sistema interno; Sanctum nativo, zero config adicional.
- [2026-05-28] [Arquiteto] MailDev como SMTP local de desenvolvimento — Motivo: elimina dependência de Mailtrap/credenciais externas em dev; e-mails capturados localmente via Web UI em :1080 sem configuração; substituído por SMTP real em produção via `.env`.

## Features Implementadas

- **0001** Auth e Gerenciamento de Usuários
- **0002** Acervo de Livros e Categorias
- **0003** Empréstimos e Devoluções\n- **0004** Dashboard — 4 cards, gráfico barras (CSS), top 5 livros, leitores em atraso. Rota padrão. — registro com transaction, controle de prazo 14 dias, status active/overdue/returned, atualização automática de quantity. — CRUD livros+categorias, soft delete, filtro/busca, badge quantidade. — Login (Sanctum token), CRUD de usuários por role (admin/bibliotecario/leitor), seed admin@biblioteca.local/admin, soft delete + anonimização LGPD.
- **0006** Design System "Minimalist Modern" — Electric Blue gradient #0052FF→#4D7CFF, Calistoga+Inter+JetBrains Mono, framer-motion, tokens em tailwind.config.js+CSS vars, PageHeader reutilizável, redesign completo do SPA (sidebar, login, todas as páginas). framer-motion@12.40.0 instalado no container (docker exec biblioteca_frontend npm install framer-motion). Suite 43/43 ✅.

## Features em Andamento

_(nenhuma)_

## Riscos Conhecidos

- LGPD: dados pessoais de leitores requerem consentimento explícito e mecanismo de anonimização — implementar desde o cadastro (não postergar).
- Controle de exemplares: se biblioteca tem múltiplos exemplares do mesmo livro, o campo `quantidade` em `books` pode ser insuficiente futuramente — considerar tabela `book_copies` em v2.
