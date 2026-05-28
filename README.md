# Biblioteca UNINOVE — Sistema de Gerenciamento de Biblioteca

Sistema web para bibliotecas de pequeno e médio porte: controle de acervo, empréstimos, devoluções e relatórios.

## Stack

| Componente | Tecnologia |
|-----------|-----------|
| API | Laravel 11 + PHP 8.3 |
| SPA | React 18 + TypeScript + Vite |
| Banco | PostgreSQL 16 |
| Cache/Fila | Redis 7 |

## Subir tudo

```bash
# 1. Copiar variáveis de ambiente
cp .env.example .env
# Editar .env: definir DB_PASSWORD, REDIS_PASSWORD, DB_DATABASE, DB_USERNAME

# 2. Subir todos os serviços
docker compose up
```

**Primeira build:** ~5-8 minutos (composer create-project + npm ci). Builds subsequentes: ~30s.

## Verificar bootstrap

```bash
# API
curl http://localhost:8000/health
# {"status":"ok","service":"biblioteca-backend","version":"0.0.1"}

# Frontend
open http://localhost:5173
```

## Portas

| Serviço | Porta |
|---------|-------|
| Backend API | 8000 |
| Frontend SPA | 5173 |
| PostgreSQL | 5432 |
| Redis | 6379 |

## Documentação

- `specs/ARCHITECTURE.md` — decisões de arquitetura, stack, padrões
- `specs/DEPLOYMENT.md` — manual de publicação em produção
- `specs/MEMORY.md` — histórico de decisões
- `specs/COMPONENTS.md` — inventário de componentes reutilizáveis

## Desenvolvimento

```bash
# Testes backend
docker compose exec backend php artisan test

# Testes frontend
docker compose exec frontend npm run test

# Migrations
docker compose exec backend php artisan migrate

# Seed dados demo
docker compose exec backend php artisan db:seed
```
