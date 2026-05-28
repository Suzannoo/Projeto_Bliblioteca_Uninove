# ─── Stage: dev (Vite HMR) ───────────────────────────────────────────────────
FROM node:20.14-alpine AS dev

WORKDIR /app

# Instalar dependências primeiro (melhor cache de layer)
COPY package.json package-lock.json* ./
RUN npm ci

COPY . .

EXPOSE 5173

HEALTHCHECK --interval=30s --timeout=10s --start-period=30s \
    CMD wget -qO- http://localhost:5173 > /dev/null || exit 1

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]

# ─── Stage: builder (build de produção) ──────────────────────────────────────
FROM node:20.14-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --ignore-scripts

COPY . .
RUN npm run build

# ─── Stage: production (serve estático via nginx) ────────────────────────────
FROM nginx:1.25-alpine AS production

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=10s \
    CMD wget -qO- http://localhost/health > /dev/null || exit 1
