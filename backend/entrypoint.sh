#!/bin/sh
set -e

# Sincronizar variáveis críticas do docker-compose para /app/.env
# (Laravel 11 usa DotEnv mutable — .env sobrescreve OS env vars)
sync_env() {
  local key="$1"
  local value="$2"
  if grep -q "^${key}=" /app/.env 2>/dev/null; then
    sed -i "s|^${key}=.*|${key}=${value}|" /app/.env
  else
    echo "${key}=${value}" >> /app/.env
  fi
}

sync_env DB_CONNECTION   "${DB_CONNECTION:-pgsql}"
sync_env DB_HOST         "${DB_HOST:-db}"
sync_env DB_PORT         "${DB_PORT:-5432}"
sync_env DB_DATABASE     "${DB_DATABASE}"
sync_env DB_USERNAME     "${DB_USERNAME}"
sync_env DB_PASSWORD     "${DB_PASSWORD}"
sync_env REDIS_HOST      "${REDIS_HOST:-redis}"
sync_env REDIS_PORT      "${REDIS_PORT:-6379}"
sync_env REDIS_PASSWORD  "${REDIS_PASSWORD}"
sync_env CACHE_STORE     "${CACHE_STORE:-redis}"
sync_env SESSION_DRIVER  "${SESSION_DRIVER:-redis}"
sync_env QUEUE_CONNECTION "${QUEUE_CONNECTION:-redis}"

# Sincronizar dependências se composer.json mudou
echo "[entrypoint] Sincronizando dependências..."
composer install --no-interaction --no-progress --prefer-dist 2>&1 | tail -5

# Gerar APP_KEY se não definido
if [ -z "$APP_KEY" ]; then
  echo "[entrypoint] Gerando APP_KEY..."
  php artisan key:generate --force
fi

# Aguardar banco ficar disponível
echo "[entrypoint] Aguardando banco de dados..."
until php -r "
  try {
    new PDO(
      'pgsql:host=${DB_HOST};port=${DB_PORT};dbname=${DB_DATABASE}',
      '${DB_USERNAME}',
      '${DB_PASSWORD}'
    );
    exit(0);
  } catch (Exception \$e) {
    exit(1);
  }
" 2>/dev/null; do
  sleep 2
done

# Executar migrations
echo "[entrypoint] Executando migrations..."
php artisan migrate --force

# Seed apenas se não houver usuários (primeiro boot ou banco zerado)
USER_COUNT=$(php artisan tinker --execute="echo App\Models\User::count();" 2>/dev/null | tail -1)
if [ "${USER_COUNT}" = "0" ]; then
  echo "[entrypoint] Banco vazio — executando seed inicial..."
  php artisan db:seed --force
fi

echo "[entrypoint] Iniciando servidor em 0.0.0.0:8000..."
exec php artisan serve --host=0.0.0.0 --port=8000
