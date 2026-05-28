# 0005 — Design Técnico

## 1. Exportação CSV
- `ReportController::exportLoans()` usa `fputcsv()` nativo PHP, stream direto
- Sem memória excessiva: `Response::stream()` — não carrega tudo em array
- Filtros passados via query string, mesma lógica do `LoanService::list()`
- Frontend: botão no `LoansPage` que faz `window.open(url_com_token_no_header)` — não funciona. Correto: `<a href>` ou fetch com Blob download

## 2. Máscaras
- Sem biblioteca externa — funções puras de formatação/limpeza
- `formatCpf(raw: string): string` — 000.000.000-00
- `formatPhone(raw: string): string` — detecta 11 ou 10 dígitos
- `cleanMask(masked: string): string` — remove não-dígitos
- Aplicadas: input onChange (display formatado), onSubmit (limpa máscara antes de enviar)

## 3. PT-BR Validation
- `backend/lang/pt_BR/validation.php` + `backend/lang/pt_BR/attributes.php`
- `bootstrap/app.php` → `->withMiddleware(fn($m) => $m->validationLocale('pt_BR'))` OU setar locale no `AppServiceProvider`
- `lang/` bind-mounted via `./backend/lang:/app/lang` (novo bind mount em docker-compose)

## 4. Senha leitor
- `UserService::create()` → se role=leitor e sem password: `$data['password'] = Str::random(16)`
- `StoreUserRequest` → password `nullable` se role=leitor (via conditional validation)
- Frontend: `UserFormModal` — hide password field se `role === 'leitor'`

## 5. CSV Download no frontend
Fetch com Authorization header → blob → download via anchor element programático.
