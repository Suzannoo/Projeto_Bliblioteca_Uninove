# 0005 — Critérios de Aceitação

## AC-001: Export retorna CSV válido
GET /api/v1/reports/loans/export → Content-Type: text/csv; header correto; linhas com dados de empréstimos.

## AC-002: Export com filtro status
?status=overdue → apenas linhas com status Em atraso no CSV.

## AC-003: CSV tem colunas corretas
Primeira linha: Leitor, E-mail Leitor, Livro, Autor, Categoria, Data Empréstimo, Prazo Devolução, Data Devolução, Status, Dias Atraso.

## AC-004: Botão Exportar na tela de empréstimos
Clique inicia download do arquivo.

## AC-005: CPF exibido formatado na tabela
CPF `12345678901` → exibido `123.456.789-01`.

## AC-006: CPF digitado com máscara no formulário
Input aceita `12345678901` ou `123.456.789-01`; armazena sem formatação.

## AC-007: Telefone exibido formatado na tabela
`11999999999` → `(11) 99999-9999`.

## AC-008: Erros de validação em PT-BR
POST /api/v1/users sem campos → resposta 422 com mensagens em português.

## AC-009: Campo senha oculto para leitor (criar)
Ao criar usuário com role=leitor → campo senha não aparece no formulário.

## AC-010: Campo senha oculto para leitor (editar)
Ao editar usuário com role=leitor → campo senha não aparece no formulário.

## AC-011: Leitor criado sem senha tem senha gerada automaticamente
POST /api/v1/users com role=leitor sem password → 201; usuário criado com senha aleatória (não exposta).

## AC-012: Senha ainda obrigatória para admin/bibliotecario novo
POST /api/v1/users sem password e role=admin → 422.
