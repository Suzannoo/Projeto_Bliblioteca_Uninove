# Arquitetura — Sistema de Biblioteca Online (Suzzy Biblioteca)

## 1. Visão Geral

Sistema web para gestão de bibliotecas de pequeno e médio porte. Controle de acervo (livros/categorias), gestão de leitores, registro de empréstimos e devoluções com controle de prazo, e geração de relatórios e indicadores básicos.

**Componentes:**
- API REST (Laravel 11)
- SPA React 18 (interface web responsiva — mobile via browser)
- PostgreSQL 16 (banco relacional)
- Redis 7 (cache de relatórios + filas de notificação)

**Escopo:** Monolito modular. Microserviços rejeitados — problema é CRUD + relatórios para pequena equipe; complexidade não se justifica.

---

## 2. Stack Tecnológica

| Camada | Tecnologia | Versão | Justificativa |
|--------|-----------|--------|---------------|
| Backend | Laravel | 11.x | Maduro para CRUD, Eloquent ORM, migrations, Sanctum auth built-in |
| Runtime Backend | PHP | 8.3 | Requisito Laravel 11; performance significativamente melhor vs PHP 8.0 |
| Frontend | React | 18.x | SPA reativa, TypeScript, ecossistema amplo, funciona em mobile via browser |
| Linguagem Frontend | TypeScript | 5.x | Tipagem previne bugs, melhora DX |
| Build Frontend | Vite | 5.x | HMR rápido, build otimizado |
| Banco de Dados | PostgreSQL | 16.x | Relacional, queries analíticas superiores ao MySQL, JSONB para extensões |
| Cache / Fila | Redis | 7.2 | Cache de relatórios (TTL configurável) + fila de notificações de prazo |
| Auth | Laravel Sanctum | 4.x | Token stateless para SPA — nativo Laravel, sem overhead OAuth2 |
| UI Components | shadcn/ui + Tailwind CSS | latest | Componentes acessíveis (Radix UI base), sem lock-in de vendor |
| HTTP Client | Axios | 1.x | Interceptors para auth + error handling centralizados |
| Estado Global | Zustand | 4.x | Leve, sem boilerplate Redux, suficiente para escopo |
| Testes Backend | PHPUnit + Laravel Test Helpers | 11.x | Integrado ao framework |
| Testes Frontend | Vitest + React Testing Library | latest | Integrado ao Vite |
| E2E | Playwright | latest | Multi-browser, API clara |
| Lint/Format Backend | Laravel Pint (PHP CS Fixer) | 1.x | PSR-12, configuração zero |
| Lint/Format Frontend | ESLint + Prettier | latest | Padrão React/TS |

---

## 3. Estrutura de Pastas

```
biblioteca-app/
├── backend/                        # API Laravel 11
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/        # Controllers REST por domínio (index/show/store/update/destroy)
│   │   │   ├── Middleware/         # Auth, rate limiting, logging de requests
│   │   │   └── Requests/           # Form Requests: validação + autorização por endpoint
│   │   ├── Models/                 # Eloquent Models (um por tabela)
│   │   ├── Services/               # Lógica de negócio (LoanService, ReportService, etc.)
│   │   ├── Repositories/           # Abstração de queries complexas para relatórios
│   │   ├── DTOs/                   # Data Transfer Objects (PHP readonly classes)
│   │   └── Exceptions/             # Exceções de domínio tipadas
│   ├── database/
│   │   ├── migrations/             # Schema versionado (nunca editar migration antiga)
│   │   ├── factories/              # Factories para testes e seeders (uma por Model)
│   │   └── seeders/                # Dados iniciais: categorias, admin, livros demo
│   ├── routes/
│   │   └── api.php                 # Rotas REST versionadas em /api/v1/...
│   ├── tests/
│   │   ├── Feature/                # Testes de integração (HTTP → banco real)
│   │   └── Unit/                   # Apenas utilitários puros isolados
│   ├── Dockerfile
│   ├── entrypoint.sh
│   ├── .dockerignore
│   └── README.md
├── frontend/                       # SPA React 18 + TypeScript
│   ├── src/
│   │   ├── components/             # Componentes reutilizáveis (ver COMPONENTS.md)
│   │   ├── pages/                  # Páginas roteadas (uma pasta por rota)
│   │   ├── services/               # Axios wrappers por recurso (bookService, loanService)
│   │   ├── store/                  # Zustand stores por domínio
│   │   ├── hooks/                  # Custom hooks reutilizáveis
│   │   ├── types/                  # TypeScript interfaces e types
│   │   └── utils/                  # Helpers puros (formatação, datas, etc.)
│   ├── public/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── package.json
│   ├── vite.config.ts
│   └── README.md
├── specs/
│   ├── ARCHITECTURE.md             # Este arquivo
│   ├── DEPLOYMENT.md               # Manual de publicação em produção
│   ├── MEMORY.md                   # Decisões e histórico do projeto
│   └── COMPONENTS.md               # Inventário de componentes reutilizáveis
├── docker-compose.yml              # Sobe tudo com um comando
├── .env.example                    # Template de variáveis (nunca commitar .env)
└── README.md
```

---

## 4. Estilo Arquitetural

**Monolito modular** — backend único com módulos lógicos separados por domínio.

**Módulos lógicos no backend:**
| Módulo | Responsabilidade |
|--------|-----------------|
| `Acervo` | Livros, categorias, controle de exemplares disponíveis |
| `Leitores` | Cadastro e gestão de usuários/leitores |
| `Circulação` | Empréstimos, devoluções, cálculo de prazo, multas |
| `Relatórios` | Queries analíticas, indicadores, exportação |
| `Auth` | Autenticação, perfis de acesso |

**Separação:** Cada módulo tem seus Controllers, Services, Models e Requests próprios. Comunicação entre módulos via Services (nunca Controller chama Model de outro módulo diretamente).

---

## 5. Comunicação

**Cliente ↔ Servidor:**
- Protocolo: HTTPS em produção, HTTP em dev local
- Formato: JSON (`Content-Type: application/json`)
- Versionamento: prefix de URL `/api/v1/...`
- Auth: `Authorization: Bearer {token}` (Sanctum)
- Paginação: `?page=1&per_page=15` → resposta com `meta.pagination`

**Padrão de resposta de sucesso:**
```json
{
  "data": { "..." },
  "meta": { "pagination": { "page": 1, "per_page": 15, "total": 100, "last_page": 7 } }
}
```

**Padrão de resposta de erro (RFC 7807):**
```json
{
  "type": "/errors/validation",
  "title": "Unprocessable Entity",
  "status": 422,
  "detail": "Dados inválidos",
  "errors": { "campo": ["mensagem de erro"] }
}
```

---

## 6. Serviços Embutidos

| Serviço | Implementação | Configuração |
|---------|--------------|-------------|
| Autenticação | Laravel Sanctum (token stateless) | Expiração: 7 dias (configurável) |
| Autorização | Laravel Gates + Policies | Roles: `admin`, `bibliotecario`, `leitor` |
| Logging | Monolog via Laravel Log | JSON estruturado, rotação diária, canal separado por nível |
| Cache | Redis via Laravel Cache | TTL 1h para relatórios, 15min para listagens |
| Fila | Laravel Queue (driver Redis) | Notificações de prazo vencido assíncronas |
| Rate Limiting | Laravel Throttle Middleware | Login: 5 req/min; API geral: 300 req/min |
| Validação | Laravel Form Requests | Uma Request por endpoint com autorização embutida |
| E-mail dev (local) | MailDev 2.1 (container Docker) | SMTP 1025 sem auth; Web UI em :1080 — DEV ONLY |

---

## 7. Integrações Externas

| Sistema | Propósito | Protocolo | Autenticação | Observações |
|---------|-----------|-----------|-------------|-------------|
| MailDev (dev local) | Captura e-mails sem envio real | SMTP (porta 1025) | Nenhuma | Container Docker; Web UI em :1080; DEV ONLY |
| SMTP externo (produção) | Envio real de notificações | SMTP/TLS (porta 587) | Usuário/senha | Configurado via `MAIL_*` no `.env`; MailDev substituído em prod |

Sem outras integrações no escopo v1.

---

## 8. Banco de Dados

**SGBD:** PostgreSQL 16
**ORM:** Eloquent (Laravel)
**Migrations:** Versionadas em `database/migrations/`, nunca editar migration já executada em produção — sempre nova migration para alteração.
**Rollback:** `php artisan migrate:rollback` por batch.

**Nomenclatura:**
- Tabelas: `snake_case` plural (`book_loans`, `book_categories`)
- Colunas: `snake_case` (`borrowed_at`, `due_date`, `returned_at`)
- PKs: `id` BIGINT auto-increment
- FKs: `{tabela_singular}_id` (`book_id`, `user_id`)
- Índices: `idx_{tabela}_{coluna}`

**Soft Delete:** Habilitado em `books` e `users` — preserva histórico de empréstimos após remoção.
**Auditoria:** `created_at` + `updated_at` em todas as tabelas. Tabela `audit_logs` para operações críticas (delete, alteração de empréstimo em aberto).

**Tabelas principais:**
```
users           → leitores e funcionários (role: admin|bibliotecario|leitor)
categories      → categorias de livros
books           → acervo (titulo, autor, isbn, quantidade, categoria_id)
book_loans      → empréstimos (user_id, book_id, borrowed_at, due_date, returned_at)
audit_logs      → log de operações críticas (user_id, action, model_type, model_id, payload)
```

---

## 9. Segurança

**Autenticação:** Sanctum tokens, hash bcrypt (cost 12) para senhas.
**Autorização:** Policies por Model (`BookPolicy`, `LoanPolicy`, `UserPolicy`). Gate registrada no `AuthServiceProvider`.

**Roles:**
| Role | Permissões |
|------|-----------|
| `admin` | Tudo + gestão de usuários + relatórios completos |
| `bibliotecario` | Acervo + empréstimos + relatórios básicos |
| `leitor` | Ver próprio perfil + histórico de empréstimos pessoais |

**Proteções:**
- CORS: `config/cors.php` — permitir apenas domínio do frontend configurado em `.env`
- Rate limiting: Throttle Middleware por IP
- SQL Injection: Eloquent + query builder parametrizado — raw queries proibidas com input do usuário
- XSS: React escapa por padrão; backend retorna JSON, nunca HTML com dados do usuário
- Validação: toda entrada validada via Form Requests antes de chegar no Controller
- TLS: obrigatório em produção (Let's Encrypt via nginx)

**LGPD:**
- Dados pessoais coletados: nome, e-mail, CPF (opcional), telefone
- Finalidade: identificação do leitor para empréstimos
- Retenção: dados de leitores inativos por 5 anos após último empréstimo
- Direito ao esquecimento: soft delete + anonimização via endpoint `DELETE /api/v1/users/{id}` (admin)
- Consentimento: checkbox obrigatório no cadastro com timestamp registrado

---

## 10. Padrões de Código

**Backend (PHP/Laravel):**
- Controllers: `{Recurso}Controller` PascalCase, apenas métodos REST padrão
- Services: `{Dominio}Service` — lógica de negócio, retornam Models ou DTOs, nunca `Response`
- Form Requests: `{Acao}{Recurso}Request` (ex: `StoreLoanRequest`, `UpdateBookRequest`)
- Models: singular PascalCase (`Book`, `BookLoan`, `Category`)
- DTOs: readonly PHP classes (`BookDTO`, `LoanDTO`)

**Frontend (TypeScript/React):**
- Componentes: PascalCase (`BookCard`, `LoanTable`, `CategoryBadge`)
- Hooks: `use{Nome}` (`useBooks`, `useLoanForm`, `useAuthStore`)
- Services: `{recurso}Service` camelCase (`bookService.ts`, `loanService.ts`)
- Types: PascalCase (`Book`, `BookLoan`, `PaginatedResponse<T>`)
- Pages: PascalCase em pasta própria (`pages/Books/BooksPage.tsx`)

**Tratamento de erro:**
- Backend: exceções tipadas de domínio (ex: `BookNotAvailableException`), capturadas no `Handler` e convertidas para RFC 7807
- Frontend: interceptor Axios converte erros para `AppError` tipada — nunca mostra stack trace ao usuário

---

## 11. Estratégia de Testes

**Backend — Integração (principal):**
Rotas HTTP reais (`$this->postJson('/api/v1/...')`) com banco PostgreSQL real de teste. SEM mock em Services do próprio sistema. Mocka apenas fronteira externa (e-mail → `Mail::fake()`). Factories para toda massa de dados.

**Backend — Unitário (restrito):**
Somente: calculadoras de prazo (`LoanDueDateCalculator`), formatadores de relatório, validators com lógica complexa isolada. Sem mock de repositório ou service interno.

**Frontend — Componente:**
Vitest + React Testing Library. Cobre: renderização inicial, estados (loading/sucesso/erro/vazio), interações do usuário, validações de formulário, acessibilidade básica (roles ARIA corretos).

**Frontend — Integração:**
Componentes compostos + services mockados no nível HTTP (MSW ou `vi.mock` na camada Axios).

**E2E (Playwright):**
Fluxos críticos: login, cadastro de livro, empréstimo, devolução, geração de relatório.

**Massa de dados:**
- Factories: uma por entidade (`BookFactory`, `UserFactory`, `LoanFactory`, `CategoryFactory`)
- Seeder: `DatabaseSeeder` → 5 categorias padrão, 1 admin, 3 bibliotecários, 20 leitores, 50 livros, 30 empréstimos (mix de ativos e devolvidos)
- Factories reutilizadas em testes de integração — nunca fixtures JSON manuais

**Atributos de teste em UI:**
`data-testid` obrigatório em: campos de formulário, botões de ação, containers de estado (loading, erro, vazio, lista de itens).

---

## 12. Acessibilidade

**Nível alvo:** WCAG 2.1 AA

**Obrigatórios:**
- Todos elementos interativos com `aria-label` ou texto visível descritivo
- Formulários: `<label htmlFor>` associado ao `id` do campo
- Mensagens de erro: `aria-describedby` apontando para o elemento de erro
- Imagens de capas de livros: `alt` descritivo
- Foco visível em todos elementos focáveis (nunca `outline: none` sem alternativa)
- Tabelas de dados: `<caption>`, `scope` nos `<th>`

**Navegação por teclado:** Tab order lógico. Modais com focus trap (Radix Dialog faz isso automaticamente). ESC fecha modal e dropdowns.

**Contraste:** Mínimo 4.5:1 texto normal, 3:1 texto grande — verificar com Axe DevTools ou Lighthouse.

**Screen reader:** Testar fluxo de empréstimo com VoiceOver (macOS) ou NVDA (Windows) antes de cada release.

---

## 13. Deploy e Ambientes

| Ambiente | URL base | Branch | Trigger |
|----------|----------|--------|---------|
| Dev local | localhost | qualquer | `docker compose up` |
| Staging | staging.biblioteca.{dominio} | `develop` | Push automático via CI |
| Produção | biblioteca.{dominio} | `main` | Tag semântica (`v1.x.x`) |

**Containerização:** Docker em todos os ambientes. Dev usa `docker-compose.yml`. Produção usa Docker Compose ou Swarm no VPS.
**CI/CD:** GitHub Actions (ver `DEPLOYMENT.md`).
**Variáveis:** `.env` local (nunca commitado), secrets no GitHub Actions, env vars injetadas nos containers em produção.

---

## 14. Decisões e Trade-offs

| Decisão | Alternativas consideradas | Trade-off aceito | Data |
|---------|--------------------------|-----------------|------|
| Monolito modular | Microserviços | Menos isolamento de falha; ganho: deploy simples, DX melhor para equipe pequena | 2026-05-28 |
| Laravel 11 | Node.js/Express, Django, Spring Boot | PHP menos trendy; Laravel maduro, produtivo para CRUD, migrations e seeders excelentes | 2026-05-28 |
| React 18 + TS | Angular, Vue 3 | Angular mais opinionado (bom para grandes equipes); React mais flexível para escopo pequeno | 2026-05-28 |
| PostgreSQL 16 | MySQL 8, SQLite | SQLite mais simples para dev; Postgres superior para queries analíticas e escalabilidade | 2026-05-28 |
| Sanctum (token) | JWT puro, OAuth2, Passport | OAuth2 overkill para sistema interno; Sanctum nativo, sem config adicional | 2026-05-28 |
| shadcn/ui + Tailwind | Material UI, Ant Design, Chakra | MUI mais completo; shadcn mais leve, acessível por padrão (Radix), zero lock-in | 2026-05-28 |
| Redis para cache e fila | DB queue, Memcached | DB queue mais simples; Redis une cache + fila em um serviço, evita polling no banco | 2026-05-28 |

---

## 15. Não-funcionais Alvo

| Atributo | Meta | Observações |
|---------|------|-------------|
| Disponibilidade | 99% mensal | Sem SLA rígido; manutenção em horário fechado da biblioteca |
| Latência P95 | < 500ms (listagens), < 3s (relatórios) | Com cache Redis para relatórios |
| Throughput | 50 req/s simultâneas | Biblioteca pequena; pico em abertura do dia |
| Escalabilidade | Vertical (v1), Horizontal (v2) | Sessão no Redis já habilita horizontal sem mudança de código |
| Recuperação | RTO < 2h, RPO < 24h | Backup diário do PostgreSQL via pg_dump |
| LGPD | Compliant | Minimização, consentimento, anonimização e retenção implementados desde v1 |
