# 0004 — Design Técnico: Dashboard

## 1. Resumo
Endpoint único `GET /api/v1/reports/dashboard` — um `ReportController` sem Policy
(qualquer auth:sanctum admin/bibliotecario acessa), um `ReportService` com 4 queries
independentes. Frontend: página `DashboardPage` com 4 `StatCard` reutilizáveis,
`BarChart` em CSS puro e duas tabelas de ranking.

## 2. Alternativas
| Decisão | Alternativa | Motivo |
|---------|-------------|--------|
| Endpoint único | 4 endpoints separados | Reduz waterfalls — dashboard carrega em 1 request |
| Barras CSS puro | Recharts/Chart.js | Sem dependência extra; design suficiente para escopo |
| ReportService sem Policy | LoanPolicy | Reports são read-only para qualquer auth — sem dados sensíveis além do previsto |

## 3. Arquivos Backend
```
Controllers/ ReportController.php   index() → retorna dashboard completo
Services/    ReportService.php      4 métodos: cards(), loansByMonth(), topBooks(), overdueReaders()
```

## 4. Arquivos Frontend
```
types/         report.ts   DashboardData, StatCard types
services/      reportService.ts
pages/dashboard/
  DashboardPage.tsx
components/ui/
  StatCard.tsx      card com ícone, título, valor — reutilizável
  BarChart.tsx      barras CSS puro com label e valor
```

## 5. Queries (ReportService)

### cards()
```sql
total_books_quantity: SELECT SUM(quantity) FROM books WHERE deleted_at IS NULL
total_readers:        SELECT COUNT(*) FROM users WHERE role='leitor' AND deleted_at IS NULL
active_loans:         SELECT COUNT(*) FROM book_loans WHERE returned_at IS NULL AND due_date >= CURRENT_DATE
overdue_loans:        SELECT COUNT(*) FROM book_loans WHERE returned_at IS NULL AND due_date < CURRENT_DATE
```

### loansByMonth() — últimos 6 meses
```sql
SELECT TO_CHAR(borrowed_at, 'YYYY-MM') AS month, COUNT(*) AS count
FROM book_loans
WHERE borrowed_at >= NOW() - INTERVAL '6 months'
GROUP BY month ORDER BY month
```

### topBooks()
```sql
SELECT b.id, b.title, b.author, COUNT(bl.id) AS loans_count
FROM books b JOIN book_loans bl ON bl.book_id = b.id
GROUP BY b.id ORDER BY loans_count DESC LIMIT 5
```

### overdueReaders()
```sql
SELECT bl.id, u.name, u.email, b.title, bl.due_date,
       CURRENT_DATE - bl.due_date AS days_overdue
FROM book_loans bl
JOIN users u ON u.id = bl.user_id
JOIN books b ON b.id = bl.book_id
WHERE bl.returned_at IS NULL AND bl.due_date < CURRENT_DATE
ORDER BY bl.due_date ASC
```
