# 0003 — Critérios de Aceitação

## AC-001: Registrar empréstimo com sucesso
POST /api/v1/loans com livro disponível e leitor válido → 201; `book.quantity` decrementado em 1.

## AC-002: Livro sem exemplares bloqueia empréstimo
POST com livro quantity=0 → 422.

## AC-003: Leitor com 3 empréstimos ativos bloqueia novo
POST com leitor já com 3 ativos → 422.

## AC-004: due_date = borrowed_at + 14 dias
Campo `due_date` na resposta = data de hoje + 14 dias.

## AC-005: Registrar devolução
POST /api/v1/loans/{id}/return → 200; `returned_at` preenchido; `book.quantity` incrementado em 1.

## AC-006: Devolução dupla bloqueada
POST /return em empréstimo já devolvido → 422.

## AC-007: Listagem com filtro de status
GET /api/v1/loans?status=overdue → apenas empréstimos em atraso.

## AC-008: Listagem com filtro de leitor
GET /api/v1/loans?user_id={id} → apenas empréstimos do leitor.

## AC-009: Status calculado correto
Empréstimo com due_date passado e sem returned_at → status = "overdue".
Empréstimo com returned_at preenchido → status = "returned".
Empréstimo com due_date futuro e sem returned_at → status = "active".

## AC-010: Frontend — badge de status correto
Empréstimo ativo → badge verde. Em atraso → badge vermelho. Devolvido → badge cinza.

## AC-011: Frontend — seleção de leitor e livro no modal
Modal lista apenas usuários com role=leitor. Select de livros lista apenas com quantity > 0.

## AC-012: Frontend — botão devolver
Empréstimos ativos/em atraso mostram botão "Devolver". Devolvidos não mostram.
