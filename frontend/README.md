# biblioteca-frontend

SPA — React 18 + TypeScript + Vite + Tailwind CSS.

## Rodar localmente

```bash
# Via Docker (recomendado)
cd ..
docker compose up frontend

# Direto (requer Node 20+)
npm ci
npm run dev
```

## URLs

- Dev: http://localhost:5173
- Proxy `/api/*` → http://localhost:8000

## Testes

```bash
npm run test           # watch mode
npm run test:coverage  # relatório de cobertura
```

## Build de produção

```bash
npm run build
npm run preview        # testar build localmente
```

## Estrutura

```
src/
├── components/   → Componentes reutilizáveis (registrar em COMPONENTS.md)
├── pages/        → Páginas roteadas
├── services/     → Axios wrappers por recurso
├── store/        → Zustand stores
├── hooks/        → Custom hooks
├── types/        → TypeScript interfaces
└── utils/        → Helpers puros
```

## Porta: 5173
