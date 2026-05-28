# 0005 — Melhorias de UX: Exportação, Máscaras, Validações PT-BR, Senha Leitor

## 1. Exportação de movimentação de livros (CSV)

### Endpoint
```
GET /api/v1/reports/loans/export?status=&user_id=&from=&to=
```
Retorna `Content-Type: text/csv` com `Content-Disposition: attachment; filename="movimentacao_YYYY-MM-DD.csv"`

### Colunas do CSV
Leitor, E-mail Leitor, Livro, Autor, Categoria, Data Empréstimo, Prazo Devolução, Data Devolução, Status, Dias Atraso

### Filtros opcionais
- `status`: active | overdue | returned (vazio = todos)
- `user_id`: filtrar por leitor específico
- `from` / `to`: intervalo de datas (borrowed_at)

### Regra
- Botão "Exportar CSV" na tela de Empréstimos
- Mesmo filtro de status já aplicado na tela é usado no export

## 2. Máscaras CPF e Telefone (frontend)

### CPF
- Armazenado: 11 dígitos sem formatação (`12345678901`)
- Exibido na tabela: `123.456.789-01`
- Input no formulário: máscara `000.000.000-00`, submete apenas dígitos

### Telefone
- Armazenado: dígitos sem formatação
- Exibido na tabela: formatado `(11) 99999-9999` (celular) ou `(11) 9999-9999` (fixo)
- Input no formulário: máscara dinâmica baseada no tamanho

## 3. Mensagens de validação em PT-BR (backend)

Criar `lang/pt_BR/validation.php` com mensagens traduzidas para todos os campos do sistema.
Configurar `APP_LOCALE=pt_BR` no `.env`.

Campos com mensagens específicas:
- required → "O campo :attribute é obrigatório."
- email → "O campo :attribute deve ser um e-mail válido."
- unique → "Este :attribute já está em uso."
- min → "O campo :attribute deve ter no mínimo :min caracteres."
- max → "O campo :attribute não pode ter mais de :max caracteres."
- integer → "O campo :attribute deve ser um número inteiro."
- min (numeric) → "O campo :attribute deve ser no mínimo :min."
- exists → "O :attribute selecionado não existe."
- in → "O valor selecionado para :attribute é inválido."
- size → "O campo :attribute deve ter exatamente :size caracteres."

Nomes dos atributos em PT-BR:
name→nome, email→e-mail, password→senha, role→perfil, cpf→CPF,
phone→telefone, category_id→categoria, title→título, author→autor,
quantity→quantidade, user_id→leitor, book_id→livro

## 4. Campo Senha oculto para Leitor

### Regra
Ao criar ou editar usuário com `role = leitor`:
- Campo senha NÃO é exibido no frontend
- Backend gera senha aleatória automática se não fornecida para leitores

### Lógica frontend (UserFormModal)
```
if (role === 'leitor') → não renderizar campo senha
if (role !== 'leitor' && !isEditing) → senha obrigatória
if (role !== 'leitor' && isEditing) → senha opcional (deixe em branco para manter)
```

### Lógica backend (StoreUserRequest)
- Se role=leitor e sem password → gerar `Str::random(16)` automaticamente no Service
