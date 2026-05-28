# 0003 — Design Técnico: Empréstimos

## 1. Resumo
`BookLoan` model + `LoanService` que encapsula criação (decrementa quantity), devolução
(incrementa quantity), listagem com status calculado. `LoanPolicy` simétrica a BookPolicy.
Frontend: `LoansPage` com tabela + filtros + modal de criação, `LoanStatusBadge` reutilizável.
Atualização de quantity dentro de DB transaction para evitar race condition.

## 2. Alternativas
| Decisão | Alternativa | Motivo |
|---------|-------------|--------|
| quantity no Book (contador) | tabela book_copies separada | Escopo v1; copies em v2 |
| status calculado (não armazenado) | coluna status | Evita inconsistência; derivado é sempre correto |
| DB transaction no empréstimo/devolução | sem transaction | Previne quantity negativa em concorrência |

## 3. Banco de Dados
```sql
book_loans (
  id, user_id → users.id, book_id → books.id,
  borrowed_at TIMESTAMP NOT NULL DEFAULT now(),
  due_date    DATE NOT NULL,
  returned_at TIMESTAMP NULL,
  timestamps  -- created_at, updated_at
)
```
Sem soft delete — empréstimos são histórico permanente.

## 4. Arquivos Backend
```
migrations/  2026_05_28_000005_create_book_loans_table.php
Models/      BookLoan.php  (BelongsTo user, BelongsTo book; accessor status)
Policies/    LoanPolicy.php
Services/    LoanService.php  create(), returnLoan(), list(filters)
Controllers/ LoanController.php  index, show, store, return
Requests/    StoreLoanRequest.php
Factories/   BookLoanFactory.php  states: active(), overdue(), returned()
Seeders/     LoanSeeder.php
```

## 5. Arquivos Frontend
```
types/    loan.ts   BookLoan, LoanStatus, CreateLoanDTO, PaginatedLoans
services/ loanService.ts
pages/loans/
  LoansPage.tsx
  LoanFormModal.tsx   select leitor + select livro disponível
components/ui/
  LoanStatusBadge.tsx   ativo(verde) | atraso(vermelho) | devolvido(cinza)
```

## 6. LoanService (lógica crítica)
```php
create(data):
  DB::transaction(function() {
    lock book for update
    if book.quantity == 0 → ValidationException
    if reader active loans >= LOAN_MAX_ACTIVE → ValidationException
    book.decrement('quantity')
    return BookLoan::create([...due_date = now + LOAN_DEFAULT_DAYS])
  })

returnLoan(loan):
  DB::transaction(function() {
    if loan.returned_at != null → ValidationException
    loan.update(['returned_at' => now()])
    loan.book.increment('quantity')
  })
```

## 7. Status accessor no Model
```php
public function getStatusAttribute(): string {
  if ($this->returned_at) return 'returned';
  if ($this->due_date < today()) return 'overdue';
  return 'active';
}
```

## 8. Contrato API
```json
POST /api/v1/loans  { "user_id": 5, "book_id": 3 }
→ 201 { "data": { "id":1, "user": {...}, "book": {...},
         "borrowed_at":"...", "due_date":"...", "returned_at":null, "status":"active" } }

POST /api/v1/loans/1/return  (body vazio)
→ 200 { "data": { ..., "returned_at":"...", "status":"returned" } }
```
