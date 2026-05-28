# 0002 — Design Técnico: Acervo

## 1. Resumo
Duas entidades novas: `Category` e `Book`. Políticas simétricas: admin e bibliotecário têm acesso idêntico. `CategoryService` e `BookService` encapsulam negócio. Validação de RN-004 (categoria com livros não pode ser excluída) no `CategoryService`. Frontend: duas páginas novas na sidebar, modal de livro com select de categorias carregado da API.

## 2. Banco de Dados

```sql
categories (id, name, deleted_at, timestamps)
books      (id, title, author, quantity, category_id → categories.id, deleted_at, timestamps)
```

## 3. Arquivos Backend

```
migrations/
  2026_05_28_000003_create_categories_table.php
  2026_05_28_000004_create_books_table.php
Models/
  Category.php   SoftDeletes, HasMany books
  Book.php       SoftDeletes, BelongsTo category
Policies/
  CategoryPolicy.php   viewAny/create/update/delete → admin|bibliotecario
  BookPolicy.php       viewAny/view/create/update/delete → admin|bibliotecario
Services/
  CategoryService.php  list(), create(), update(), delete() + verifica livros ativos
  BookService.php      list(filters), create(), update(), delete()
Controllers/
  CategoryController.php  index, store, update, destroy
  BookController.php      index, show, store, update, destroy
Requests/
  StoreCategoryRequest.php
  UpdateCategoryRequest.php
  StoreBookRequest.php
  UpdateBookRequest.php
Factories/
  CategoryFactory.php
  BookFactory.php
Seeders/
  CategorySeeder.php   5 categorias padrão
  BookSeeder.php       20 livros distribuídos pelas categorias
```

## 4. Arquivos Frontend

```
types/
  book.ts       Book, CreateBookDTO, UpdateBookDTO, PaginatedBooks
  category.ts   Category
services/
  categoryService.ts  list(), create(), update(), remove()
  bookService.ts      list(), get(), create(), update(), remove()
pages/
  books/
    BooksPage.tsx       tabela + filtro + busca + paginação
    BookFormModal.tsx   modal create/edit com select categoria
  categories/
    CategoriesPage.tsx  lista + modal inline
    CategoryFormModal.tsx
components/
  ui/
    QuantityBadge.tsx   badge verde(≥1) / vermelho(=0)
```

## 5. Política de acesso (BookPolicy / CategoryPolicy)

Ambas: qualquer método → `in_array($auth->role, ['admin', 'bibliotecario'])`.

## 6. Sidebar atualizada
Adicionar itens "Acervo" (`/livros`) e "Categorias" (`/categorias`) ao Sidebar existente.
