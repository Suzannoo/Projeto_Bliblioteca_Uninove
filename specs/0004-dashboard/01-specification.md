# 0004 — Dashboard e Relatórios

## 1. Objetivo
Tela inicial do sistema com indicadores de movimentação do acervo e relatórios básicos
para tomada de decisão por admin e bibliotecário.

## 2. Atores
Admin e bibliotecário — acesso idêntico ao dashboard.

## 3. Indicadores (Cards)
| Indicador | Descrição |
|-----------|-----------|
| Total de livros | Soma de todos os exemplares disponíveis (quantity) |
| Total de leitores | Usuários ativos com role=leitor |
| Empréstimos ativos | book_loans sem returned_at e due_date >= hoje |
| Em atraso | book_loans sem returned_at e due_date < hoje |

## 4. Gráfico — Empréstimos por mês
- Últimos 6 meses (contagem de novos empréstimos por mês)
- Apresentado como gráfico de barras

## 5. Tabelas de relatório
### Top 5 livros mais emprestados (histórico total)
Colunas: título, autor, total de empréstimos

### Leitores com empréstimos em atraso
Colunas: nome, e-mail, livro, prazo, dias em atraso

## 6. Endpoint API
```
GET /api/v1/reports/dashboard → retorna todos os dados em uma chamada
```
Response:
```json
{
  "data": {
    "cards": {
      "total_books_quantity": 120,
      "total_readers": 45,
      "active_loans": 12,
      "overdue_loans": 3
    },
    "loans_by_month": [
      { "month": "2025-12", "count": 8 },
      ...
    ],
    "top_books": [
      { "id": 1, "title": "...", "author": "...", "loans_count": 15 }
    ],
    "overdue_readers": [
      { "loan_id": 1, "reader_name": "...", "reader_email": "...",
        "book_title": "...", "due_date": "...", "days_overdue": 5 }
    ]
  }
}
```

## 7. Frontend — Dashboard
- Rota `/` → redireciona para `/dashboard` (em vez de `/livros`)
- 4 cards no topo em grid
- Gráfico de barras (implementado com CSS puro — sem biblioteca de charts)
- Dois rankings/tabelas abaixo
- Sidebar: item "Dashboard" como primeiro item

## 14. Dúvidas em Aberto
_(nenhuma)_
