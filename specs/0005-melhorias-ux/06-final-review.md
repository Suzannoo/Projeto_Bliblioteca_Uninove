# 0005 — Revisão Final: ✅ Aprovado

| Item | Status |
|------|--------|
| CSV export com todas as colunas | ✅ |
| Filtro status aplicado no export | ✅ |
| BOM UTF-8 para compatibilidade Excel | ✅ |
| Download via fetch+Blob (não window.open) | ✅ |
| Máscara CPF `000.000.000-00` no input | ✅ |
| Máscara telefone dinâmica (10/11 dígitos) | ✅ |
| CPF/telefone formatados na tabela | ✅ |
| Submete apenas dígitos para API | ✅ |
| Validações em PT-BR com atributos traduzidos | ✅ |
| Campo senha oculto para role=leitor | ✅ |
| Senha aleatória gerada automaticamente para leitor | ✅ |
| Senha obrigatória para admin/bibliotecario novo | ✅ |

## 🟡 Atenção
- `lang/` bind-mounted mas novo container precisa do diretório criado no host primeiro (já criado).
- Export sem paginação — para bases grandes (>10k empréstimos), adicionar range de datas obrigatório ou paginação de streaming.
