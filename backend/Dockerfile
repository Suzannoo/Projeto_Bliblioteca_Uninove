# ─── Stage 1: Bootstrap Laravel (executa composer create-project) ────────────
FROM php:8.3-fpm-alpine AS bootstrap

RUN apk add --no-cache git curl unzip libpq-dev oniguruma-dev linux-headers autoconf gcc g++ make

COPY --from=composer:2.8 /usr/bin/composer /usr/bin/composer

RUN docker-php-ext-install pdo pdo_pgsql pcntl bcmath mbstring \
    && pecl install redis \
    && docker-php-ext-enable redis

WORKDIR /laravel-base

# Criar projeto Laravel 11 limpo
RUN composer create-project laravel/laravel . "^11.0" --prefer-dist --no-interaction --no-progress

# ─── Stage 2: Dev (hot-reload via bind mount) ─────────────────────────────────
FROM php:8.3-fpm-alpine AS dev

RUN apk add --no-cache libpq curl oniguruma

# Copiar extensões compiladas do bootstrap
COPY --from=bootstrap /usr/local/lib/php/extensions/ /usr/local/lib/php/extensions/
COPY --from=bootstrap /usr/local/etc/php/conf.d/ /usr/local/etc/php/conf.d/
COPY --from=composer:2.8 /usr/bin/composer /usr/bin/composer

WORKDIR /app

# Copiar base Laravel (vendor + arquivos base do framework)
COPY --from=bootstrap /laravel-base/ .

# Copiar código customizado por cima do base (sobrescreve routes, app, database)
COPY app/ app/
COPY routes/ routes/
COPY database/ database/
COPY tests/ tests/

COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=10s --start-period=90s \
    CMD curl -sf http://localhost:8000/health > /dev/null || exit 1

ENTRYPOINT ["/entrypoint.sh"]

# ─── Stage 3: Production (imagem otimizada) ───────────────────────────────────
FROM dev AS production

RUN composer install --no-dev --optimize-autoloader --no-interaction \
    && php artisan config:cache \
    && php artisan route:cache \
    && php artisan view:cache

USER www-data
