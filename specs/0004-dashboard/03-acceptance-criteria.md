# 0004 — Critérios de Aceitação

## AC-001: Endpoint retorna estrutura completa
GET /api/v1/reports/dashboard com token → 200 com `data.cards`, `data.loans_by_month`,
`data.top_books`, `data.overdue_readers`.

## AC-002: Cards com valores corretos
`cards.active_loans` = contagem real de empréstimos ativos no banco.
`cards.overdue_loans` = contagem real de em atraso.

## AC-003: loans_by_month com 6 meses
Array com no máximo 6 entradas, cada uma com `month` (YYYY-MM) e `count`.

## AC-004: top_books com no máximo 5
Array de até 5 livros com `loans_count` decrescente.

## AC-005: overdue_readers com days_overdue calculado
Cada entrada tem `days_overdue` ≥ 1.

## AC-006: Sem dados sensíveis expostos
overdue_readers não expõe CPF ou senha.

## AC-007: Dashboard acessível sem role extra
Admin e bibliotecário acessam. Sem política de role adicional.

## AC-008: Frontend — 4 cards visíveis
4 `StatCard` renderizados com valores do endpoint.

## AC-009: Frontend — gráfico de barras
Barras proporcionais aos valores de `loans_by_month`.

## AC-010: Frontend — Dashboard é rota padrão
Rota `/` redireciona para `/dashboard`. Sidebar mostra "Dashboard" como primeiro item.
