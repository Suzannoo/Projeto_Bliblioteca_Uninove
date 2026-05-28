# 0005 — Relatório de Implementação: ✅ Completo

## Backend (4 arquivos modificados/criados)
- `lang/pt_BR/validation.php` — mensagens PT-BR + atributos traduzidos
- `AppServiceProvider.php` — `App::setLocale('pt_BR')`
- `ReportService.php` — `loansExport()` com Generator + cursor() para streaming
- `ReportController.php` — `exportLoans()` com StreamedResponse + BOM UTF-8
- `StoreUserRequest.php` — password nullable se role=leitor
- `UserService.php` — senha aleatória automática para leitores
- `routes/api.php` — nova rota GET /reports/loans/export
- `docker-compose.yml` — bind mount `./backend/lang:/app/lang`

## Frontend (4 arquivos modificados/criados)
- `lib/masks.ts` — funções puras: formatCpf, formatPhone, displayCpf, displayPhone, cleanDigits
- `pages/users/UserFormModal.tsx` — máscaras CPF/telefone + campo senha oculto para leitor
- `pages/users/UsersPage.tsx` — displayCpf e displayPhone na tabela
- `pages/loans/LoansPage.tsx` — botão Exportar CSV com fetch+Blob download

## Bugs corrigidos durante implementação
- sed escaping quebrou PHP → EditTool corrigiu manualmente
- `StreamedResponse` com `this->get()` em test → `getJson()` correto
- Teste phone partial `'11'` → 2 dígitos não formatados (expectativa corrigida)
