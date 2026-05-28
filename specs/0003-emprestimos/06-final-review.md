# 0003 — Revisão Final: ✅ Aprovado

| Item | Status |
|------|--------|
| Registrar empréstimo (admin+bibliotecario) | ✅ |
| Devolução com incremento automático | ✅ |
| DB transaction anti-race condition | ✅ |
| Bloquear livro sem estoque | ✅ |
| Bloquear leitor com 3 ativos | ✅ |
| due_date = +14 dias | ✅ |
| Status calculado (active/overdue/returned) | ✅ |
| Filtros status + user_id | ✅ |
| Badge verde/vermelho/cinza | ✅ |
| Botão devolver só em ativos/atraso | ✅ |
| Modal: apenas leitores + livros com estoque | ✅ |
| DatabaseTransactions (banco produção seguro) | ✅ |

## 🟡 Atenção
- `env('LOAN_DEFAULT_DAYS')` lido direto no Service (config/ não bind-mounted).
  Alternativa futura: adicionar `./backend/config:/app/config` ao docker-compose.
- Loan não tem soft delete — é histórico permanente. Adequado para o domínio.
