# biblioteca-backend

API REST — Laravel 11 + PHP 8.3 + PostgreSQL.

## Rodar localmente

```bash
# Via Docker (recomendado — sobe com todos os serviços)
cd ..
cp .env.example .env
docker compose up backend db redis

# API disponível em: http://localhost:8000
```

## Health check

```bash
curl http://localhost:8000/health
# {"status":"ok","service":"biblioteca-backend","version":"0.0.1"}
```

## Testes

```bash
docker compose exec backend php artisan test
```

## Migrations

```bash
docker compose exec backend php artisan migrate
docker compose exec backend php artisan db:seed    # dados demo
```

## Estrutura

```
app/Http/Controllers/   → Controllers REST (index/show/store/update/destroy)
app/Models/             → Eloquent Models
app/Services/           → Lógica de negócio
app/Http/Requests/      → Validação de entrada
database/migrations/    → Schema versionado
database/factories/     → Factories para testes
routes/api.php          → Rotas da API
tests/Feature/          → Testes de integração (banco real)
```

## Porta: 8000
