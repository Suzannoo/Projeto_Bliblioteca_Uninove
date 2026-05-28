# 0002 — Acervo de Livros e Categorias

## 1. Objetivo
Permitir que admin e bibliotecário gerenciem o catálogo de livros e as categorias do acervo.

## 2. Atores
| Ator | Permissão |
|------|-----------|
| `admin` | CRUD completo de livros e categorias (incluindo exclusão) |
| `bibliotecario` | CRUD completo de livros e categorias (incluindo exclusão) |
| `leitor` | Sem acesso ao sistema |

## 3. Histórias de Usuário

### Categorias
- **US-001** Como admin/bibliotecário, quero listar categorias para visualizar o catálogo.
- **US-002** Como admin/bibliotecário, quero criar categorias para organizar os livros.
- **US-003** Como admin/bibliotecário, quero editar o nome de uma categoria.
- **US-004** Como admin/bibliotecário, quero excluir uma categoria (soft delete).

### Livros
- **US-005** Como admin/bibliotecário, quero listar livros (filtrar por categoria, buscar por título/autor).
- **US-006** Como admin/bibliotecário, quero cadastrar um livro com título, autor, quantidade e categoria.
- **US-007** Como admin/bibliotecário, quero editar os dados de um livro.
- **US-008** Como admin/bibliotecário, quero excluir um livro (soft delete).

## 4. Regras de Negócio
- RN-001: Nome de categoria único (case-insensitive).
- RN-002: Título + autor únicos por par (mesmo livro não cadastrado duas vezes).
- RN-003: Quantidade mínima 0 (livro pode estar sem exemplares).
- RN-004: Não é possível excluir categoria que tenha livros ativos vinculados.
- RN-005: Soft delete — livro/categoria excluído some da listagem mas permanece no banco.
- RN-006: Quantidade é número inteiro ≥ 0.

## 5. Campos

### Categoria
| Campo | Tipo | Obrigatoriedade | Regras |
|-------|------|----------------|--------|
| name | string | Obrigatório | 2–80 chars, único |

### Livro
| Campo | Tipo | Obrigatoriedade | Regras |
|-------|------|----------------|--------|
| title | string | Obrigatório | 1–200 chars |
| author | string | Obrigatório | 1–150 chars |
| quantity | integer | Obrigatório | ≥ 0 |
| category_id | FK | Obrigatório | Categoria ativa existente |

## 6. Endpoints API
```
GET    /api/v1/categories          → lista (admin|bibliotecario)
POST   /api/v1/categories          → cria (admin|bibliotecario)
PUT    /api/v1/categories/{id}     → atualiza (admin|bibliotecario)
DELETE /api/v1/categories/{id}     → soft delete (admin|bibliotecario)

GET    /api/v1/books               → lista paginada + filtros (admin|bibliotecario)
POST   /api/v1/books               → cria (admin|bibliotecario)
GET    /api/v1/books/{id}          → detalhe (admin|bibliotecario)
PUT    /api/v1/books/{id}          → atualiza (admin|bibliotecario)
DELETE /api/v1/books/{id}          → soft delete (admin|bibliotecario)
```

## 7. Telas

### Tela de Livros
- Tabela paginada: título, autor, categoria (badge), quantidade (badge colorido: verde ≥1, vermelho =0)
- Filtro por categoria + busca por título/autor
- Botão "Novo Livro" → abre modal
- Modal: título, autor, quantidade, select de categoria
- Ações: Editar, Excluir (com confirmação)

### Tela de Categorias
- Lista simples: nome + contagem de livros ativos
- Botão "Nova Categoria" → modal inline
- Ações: Editar (inline), Excluir (com confirmação, bloqueada se tiver livros)

## 8. Navegação
- Sidebar: dois itens — "Usuários" e "Acervo" (livros) + "Categorias"

## 9. Fora do Escopo
- Upload de capa de livro
- ISBN, editora, ano de publicação (features futuras)
- Controle de exemplares individuais

## 14. Dúvidas em Aberto
_(nenhuma — requisitos confirmados)_
