# 0003 — Empréstimos e Devoluções

## 1. Objetivo
Permitir que bibliotecários registrem empréstimos de livros a leitores, controlem prazos
de devolução e registrem devoluções. A disponibilidade do livro (quantity) é atualizada
automaticamente em cada operação.

## 2. Atores
| Ator | Permissão |
|------|-----------|
| `admin` | Registrar empréstimo, registrar devolução, listar, visualizar |
| `bibliotecario` | Registrar empréstimo, registrar devolução, listar, visualizar |
| `leitor` | Sem acesso ao sistema |

## 3. Histórias de Usuário
- **US-001** Como bibliotecário, quero registrar um empréstimo selecionando leitor e livro.
- **US-002** Como bibliotecário, quero listar todos os empréstimos (filtrar por status e leitor).
- **US-003** Como bibliotecário, quero registrar a devolução de um empréstimo ativo.
- **US-004** Como bibliotecário, quero ver visualmente quais empréstimos estão em atraso.
- **US-005** Como admin/bibliotecário, quero ver o histórico completo de empréstimos.

## 4. Regras de Negócio
- RN-001: Livro sem exemplares disponíveis (quantity = 0) não pode ser emprestado.
- RN-002: Leitor não pode ter mais de `LOAN_MAX_ACTIVE=3` empréstimos ativos simultâneos.
- RN-003: Um empréstimo é de 1 livro para 1 leitor. `due_date = borrowed_at + LOAN_DEFAULT_DAYS`.
- RN-004: Ao emprestar → `book.quantity -= 1`. Ao devolver → `book.quantity += 1`.
- RN-005: Empréstimo em atraso = `due_date < now() AND returned_at IS NULL`.
- RN-006: Não é possível devolver um empréstimo já devolvido.
- RN-007: Devolução registra `returned_at = now()`.

## 5. Campos
### Empréstimo (`book_loans`)
| Campo | Tipo | Regras |
|-------|------|--------|
| user_id | FK → users | Leitor ativo |
| book_id | FK → books | Livro ativo, quantity > 0 |
| borrowed_at | timestamp | Auto: now() |
| due_date | date | Auto: borrowed_at + 14 dias |
| returned_at | timestamp | Null enquanto ativo; preenchido na devolução |

### Status derivado (calculado, não armazenado)
- `active` → returned_at IS NULL AND due_date >= hoje
- `overdue` → returned_at IS NULL AND due_date < hoje
- `returned` → returned_at IS NOT NULL

## 6. Endpoints API
```
GET    /api/v1/loans                → lista paginada (filtros: status, user_id)
POST   /api/v1/loans                → registra empréstimo
GET    /api/v1/loans/{id}           → detalhe
POST   /api/v1/loans/{id}/return    → registra devolução
```

## 7. Tela de Empréstimos
- Tabela: leitor, livro, data empréstimo, prazo, status (badge: ativo/atraso/devolvido), ações
- Filtros: status + busca por nome do leitor
- Botão "Novo Empréstimo" → modal: select leitor (role=leitor), select livro (quantity>0)
- Ação "Devolver" em empréstimos ativos/em atraso
- Badge "Em atraso" vermelho, "Ativo" verde, "Devolvido" cinza

## 8. Sidebar
Adicionar item "Empréstimos" à sidebar.

## 14. Dúvidas em Aberto
_(nenhuma — requisitos confirmados)_
