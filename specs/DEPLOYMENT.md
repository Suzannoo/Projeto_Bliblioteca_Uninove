# Manual de Publicação — Sistema de Biblioteca Online

## 1. Visão Geral da Topologia de Produção

```
Internet
   │
[Cloudflare CDN/WAF + DNS]
   │
[VPS Ubuntu 22.04]
   ├── nginx (porta 80/443) ← proxy reverso + TLS
   │     ├── /api/* → backend:8000
   │     └── /* → frontend static files
   ├── backend (Laravel, porta 8000, apenas rede interna)
   ├── frontend (build estático servido pelo nginx)
   ├── PostgreSQL 16 (porta 5432, apenas rede interna)
   └── Redis 7 (porta 6379, apenas rede interna)
```

Escala inicial: 1 VPS (vertical). Horizontal possível sem mudança de código (sessão no Redis).

---

## 2. Infraestrutura

| Componente | Escolha | Observação |
|-----------|---------|-----------|
| Cloud | Qualquer VPS (DigitalOcean, Hetzner, AWS EC2) | Mínimo 2 vCPU + 2GB RAM |
| Orquestração | Docker Compose (produção simples) | Swarm se crescer |
| Banco | PostgreSQL 16 no próprio VPS | Managed DB (RDS/Supabase) em v2 |
| Cache/Fila | Redis 7 no próprio VPS | |
| Static Assets | nginx serve direto (build do React) | CDN opcional via Cloudflare |
| DNS | Cloudflare (gratuito) | Proxy ligado = WAF básico + cache |
| TLS | Let's Encrypt via Certbot | Auto-renovação |
| Backup | pg_dump diário via cron → S3/Backblaze | Ver seção 11 |

---

## 3. Pré-requisitos para Primeiro Deploy

- [ ] VPS provisionado com Ubuntu 22.04 LTS
- [ ] Docker 26+ e Docker Compose plugin instalados
- [ ] Domínio apontando para IP do VPS (A record)
- [ ] Certbot instalado no host (`apt install certbot python3-certbot-nginx`)
- [ ] Porta 80 e 443 abertas no firewall (`ufw allow 80 && ufw allow 443`)
- [ ] Usuário `deploy` criado com acesso Docker (`usermod -aG docker deploy`)
- [ ] Repositório clonado em `/opt/biblioteca-app`
- [ ] `.env` preenchido com todas as variáveis REQUIRED
- [ ] Bucket S3 ou Backblaze B2 criado para backups
- [ ] Credenciais de SMTP de produção configuradas

---

## 4. Variáveis de Ambiente de Produção

| Variável | Onde Fica | Valor |
|---------|----------|-------|
| `APP_KEY` | GitHub Secrets → injetado no deploy | Gerado por `php artisan key:generate` |
| `DB_PASSWORD` | GitHub Secrets → `.env` no VPS | Senha forte (32+ chars) |
| `DB_USERNAME` | `.env` no VPS | `biblioteca_prod` |
| `DB_DATABASE` | `.env` no VPS | `biblioteca_prod` |
| `REDIS_PASSWORD` | GitHub Secrets → `.env` no VPS | Senha forte |
| `MAIL_USERNAME` | GitHub Secrets | Credencial SMTP produção |
| `MAIL_PASSWORD` | GitHub Secrets | Credencial SMTP produção |
| `APP_URL` | `.env` no VPS | `https://biblioteca.{dominio}` |
| `FRONTEND_URL` | `.env` no VPS | `https://biblioteca.{dominio}` |
| `SANCTUM_STATEFUL_DOMAINS` | `.env` no VPS | `biblioteca.{dominio}` |

**Segredos nunca em código.** Apenas no `.env` do servidor (modo 600) e GitHub Secrets.

---

## 5. Pipeline de CI/CD (GitHub Actions)

**Arquivo:** `.github/workflows/deploy.yml`

**Gatilhos:**
- `push` para `develop` → deploy em staging
- Tag `v*.*.*` em `main` → deploy em produção

**Etapas:**
```
1. Checkout
2. Setup PHP 8.3 + Composer cache
3. composer install --no-dev
4. php artisan test (banco PostgreSQL de teste via service container)
5. Setup Node 20 + npm cache
6. npm ci && npm run build
7. Lint + type check (tsc --noEmit)
8. [se testes passaram] SSH no VPS:
   a. git pull
   b. docker compose pull (imagens pré-buildadas) OU docker compose build
   c. docker compose up -d --no-deps --scale backend=0 (zero-downtime com Swarm)
   d. docker compose exec backend php artisan migrate --force
   e. docker compose up -d
9. Smoke test: curl https://biblioteca.{dominio}/api/health
```

**Versionamento:** Semântico (`v1.2.3`). Breaking changes = major. Features = minor. Fixes = patch.

---

## 6. Procedimento de Deploy

### Deploy automatizado (via CI/CD)

```bash
# Criar tag e push
git tag v1.0.0
git push origin v1.0.0
# CI/CD cuida do resto
```

### Deploy manual de emergência

```bash
# SSH no VPS
ssh deploy@{ip-do-vps}
cd /opt/biblioteca-app

# Atualizar código
git pull origin main

# Build e subir
docker compose -f docker-compose.yml -f docker-compose.prod.yml build
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# Migrations
docker compose exec backend php artisan migrate --force

# Verificar
curl http://localhost:8000/health
```

---

## 7. Migrations de Banco

**Política:** Sempre forward-only em produção. Nunca editar migration existente — criar nova.

```bash
# Rodar migrations
docker compose exec backend php artisan migrate --force

# Ver status
docker compose exec backend php artisan migrate:status

# Rollback (usar com cuidado — apenas em staging)
docker compose exec backend php artisan migrate:rollback --step=1
```

**Migrations destrutivas** (drop column, drop table): exigem backup manual antes de executar em produção.

---

## 8. Rollback

**Critérios para ativar:**
- Health check falha por mais de 2 minutos após deploy
- Taxa de erro 5xx > 5% no Nginx access log
- Funcionalidade crítica quebrada reportada

**Procedimento:**
```bash
# Reverter para versão anterior via tag Git
git checkout v{versao-anterior}
docker compose -f docker-compose.yml -f docker-compose.prod.yml build
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
# Se migration destruiu dado: restaurar backup (ver seção 11)
```

---

## 9. Observabilidade

| Tipo | Implementação | Onde Ver |
|------|--------------|----------|
| Logs de aplicação | Laravel Log → JSON em `storage/logs/` | `docker compose logs backend` |
| Logs de acesso | Nginx access log | `docker compose logs nginx` |
| Métricas de container | `docker stats` | Terminal no VPS |
| Erros de aplicação | Laravel Log nível `error` | `storage/logs/laravel-{data}.log` |
| Uptime | Uptime Kuma (self-hosted) ou BetterUptime | Dashboard externo |

**Alerta mínimo viável:** Monitoramento de endpoint `/health` a cada 5min via UptimeRobot (gratuito) — notifica por e-mail se cair.

---

## 10. Healthchecks

| Serviço | Endpoint / Comando | Resposta Esperada |
|---------|-------------------|------------------|
| Backend API | `GET /health` | `{"status":"ok"}` HTTP 200 |
| Frontend (nginx) | `GET /` | HTTP 200 |
| PostgreSQL | `pg_isready -U {user}` | `accepting connections` |
| Redis | `redis-cli ping` | `PONG` |

---

## 11. Backups e Recuperação de Desastres

**RTO (Recovery Time Objective):** < 2 horas
**RPO (Recovery Point Objective):** < 24 horas (backup diário)

**Backup automático (cron diário às 02:00):**
```bash
# /opt/backup-biblioteca.sh
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
docker compose exec -T db pg_dump -U $DB_USERNAME $DB_DATABASE \
  | gzip > /backups/biblioteca_${DATE}.sql.gz

# Enviar para S3/Backblaze
rclone copy /backups/biblioteca_${DATE}.sql.gz remote:biblioteca-backups/

# Manter apenas 30 dias localmente
find /backups -name "*.sql.gz" -mtime +30 -delete
```

**Restaurar backup:**
```bash
# Parar backend
docker compose stop backend

# Restaurar dump
gunzip -c /backups/biblioteca_{data}.sql.gz \
  | docker compose exec -T db psql -U $DB_USERNAME $DB_DATABASE

# Subir backend
docker compose start backend
```

**Frequência de teste:** Executar restore em staging mensalmente.

---

## 12. Escalabilidade

**Vertical (fase 1):** Aumentar RAM/CPU do VPS — zero mudança de código ou infra.

**Horizontal (fase 2, quando necessário):**
- Sessão já no Redis → múltiplas instâncias backend sem sticky session
- Banco: promover para managed DB (RDS/Supabase) com réplica de leitura para relatórios
- Frontend: já é estático — distribuir via CDN

**Indicadores para escalar:** Latência P95 > 1s em pico, CPU > 80% por mais de 10min.

---

## 13. Segurança em Produção

- **Acesso SSH:** somente chave pública, porta não-padrão, `fail2ban` ativo
- **Firewall:** apenas portas 80, 443, SSH exposta. Banco e Redis em rede Docker interna.
- **TLS:** Let's Encrypt, renovação automática via `certbot renew` cron
- **Rotação de secrets:** APP_KEY e DB_PASSWORD rotacionados anualmente ou após incidente
- **Auditoria:** tabela `audit_logs` registra operações críticas (delete, alteração de empréstimo)
- **WAF básico:** Cloudflare proxy ativado (gratuito) bloqueia ataques comuns
- **Patching:** atualizar imagens Docker mensalmente; `apt upgrade` no host semanalmente
- **Rate limiting:** configurado no Nginx (10 req/s por IP) + Laravel Throttle Middleware

---

## 14. Conformidade (LGPD)

- Dados pessoais de leitores: coletados com consentimento explícito (checkbox + timestamp)
- Finalidade declarada: identificação para empréstimos
- Retenção: 5 anos após último empréstimo, depois anonimização automática via comando `php artisan users:anonymize-inactive`
- Direito ao esquecimento: endpoint `DELETE /api/v1/users/{id}` faz soft delete + anonimização (nome → "Usuário Removido", e-mail → hash irreversível)
- Backup: dumps encriptados em repouso no storage externo
- Acesso: somente funcionários autorizados (roles `admin`, `bibliotecario`) acessam dados pessoais de leitores

---

## 15. Runbook — Incidentes Comuns

### Backend retorna 500

**Diagnóstico:**
```bash
docker compose logs backend --tail=100
# Procurar por exceção no log
```
**Mitigação:** Se migration falhou — `php artisan migrate:rollback`. Se erro de código — rollback de versão.

---

### Banco não conecta

**Diagnóstico:**
```bash
docker compose ps db
docker compose exec db pg_isready -U $DB_USERNAME
```
**Mitigação:** `docker compose restart db`. Se volume corrompido — restaurar backup.

---

### Redis indisponível

**Diagnóstico:**
```bash
docker compose ps redis
docker compose logs redis
```
**Mitigação:** `docker compose restart redis`. Sessões são perdidas (usuários precisam logar novamente). Cache se reconstrói automaticamente.

---

### Disco cheio

**Diagnóstico:** `df -h` — verificar `/var/lib/docker` e `/backups`
**Mitigação:** Limpar backups antigos, logs Docker (`docker system prune`), logs de aplicação expirados.

---

### Certificado TLS expirado

**Diagnóstico:** `certbot certificates`
**Mitigação:** `certbot renew --force-renewal && nginx -s reload`

---

## 16. Contatos

| Papel | Responsabilidade | Contato |
|------|-----------------|--------|
| Tech Lead | Arquitetura, incidentes críticos | _(preencher)_ |
| Dev Backend | API, migrations, deploy | _(preencher)_ |
| Dev Frontend | SPA, build | _(preencher)_ |
| Biblioteca | Regras de negócio, homologação | _(preencher)_ |

---

## 17. Checklist de Go-Live

- [ ] DNS apontando para IP do VPS
- [ ] TLS configurado e certificado válido (`https://biblioteca.{dominio}`)
- [ ] `.env` com todas as variáveis REQUIRED preenchidas
- [ ] Schema aplicado (`php artisan migrate --force`)
- [ ] Admin criado (`php artisan db:seed --class=AdminSeeder`)
- [ ] Health check respondendo: `curl https://biblioteca.{dominio}/api/health`
- [ ] Frontend carregando: abrir `https://biblioteca.{dominio}` no browser
- [ ] Login funcionando com usuário admin
- [ ] Smoke tests manuais: cadastrar livro, cadastrar leitor, registrar empréstimo, registrar devolução
- [ ] Backup configurado e testado (restaurar dump em staging)
- [ ] Monitoramento de uptime ativo (UptimeRobot ou similar)
- [ ] Notificação de alerta configurada (e-mail ou Slack)
- [ ] Rate limiting testado (`ab -n 100 -c 10 https://...`)
- [ ] Plantão definido para primeiras 48h após go-live
