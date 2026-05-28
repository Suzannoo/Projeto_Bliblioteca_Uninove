# 0003 — Relatório de Implementação: ✅ Completo

## Backend (10 arquivos)
migration: create_book_loans_table
Model: BookLoan (status accessor, SoftDeletes ausente — histórico permanente)
Policy: LoanPolicy
Service: LoanService (transaction no create + return, lockForUpdate anti-race)
Controller: LoanController (index, show, store, return)
Request: StoreLoanRequest
Factory: BookLoanFactory (states: active, overdue, returned)
Seeder: LoanSeeder
Modified: AppServiceProvider, DatabaseSeeder, routes/api.php

## Frontend (7 arquivos)
types: loan.ts
service: loanService.ts
component: LoanStatusBadge.tsx
pages: LoansPage.tsx, LoanFormModal.tsx
Modified: Sidebar.tsx (+Empréstimos), App.tsx (+/emprestimos)

## Bugs encontrados e corrigidos
1. Route param `{loan}` não bindia com controller `$bookLoan` → renomeado para `$loan`
2. `due_date->lt()` em null quando loan legado sem due_date → null-safe guard adicionado
3. `unique()` Faker persiste entre testes com seed data → CategoryTest usa `uniqid()` em nome
4. AuthTest rate-limited ao rodar suite → `setUp` desabilita ThrottleRequests
