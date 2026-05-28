# 0002 — Critérios de Aceitação

## AC-001: Admin lista livros
GET /api/v1/books com token admin → 200 com `data[]` e `meta.pagination`

## AC-002: Bibliotecário cria livro
POST /api/v1/books com token bibliotecario → 201, livro no banco

## AC-003: Quantidade 0 permitida
POST com `quantity: 0` → 201

## AC-004: Quantidade negativa rejeitada
POST com `quantity: -1` → 422

## AC-005: Título+autor duplicado rejeitado
POST com mesmo título+autor de livro existente → 422

## AC-006: Soft delete de livro
DELETE /api/v1/books/{id} → 204; `deleted_at` preenchido, livro não aparece em GET /books

## AC-007: Criar categoria
POST /api/v1/categories com `name: "Romance"` → 201

## AC-008: Nome de categoria duplicado rejeitado
POST com mesmo nome → 422

## AC-009: Excluir categoria com livros ativos bloqueado
DELETE /api/v1/categories/{id} que tem livros → 422 com mensagem explicativa

## AC-010: Excluir categoria sem livros permitido
DELETE /api/v1/categories/{id} sem livros ativos → 204

## AC-011: Filtro por categoria
GET /api/v1/books?category_id={id} → apenas livros da categoria

## AC-012: Busca por título/autor
GET /api/v1/books?search=tolkien → livros cujo título ou autor contém o termo

## AC-013: Frontend — badge quantidade
Livro com quantity=0 → badge vermelho "0"; quantity≥1 → badge verde

## AC-014: Frontend — categorias carregadas no modal
Ao abrir modal de livro → select de categoria populado via GET /api/v1/categories
