# 0006 — Design System: Minimalist Modern

## 1. Contexto
O SPA existente usava paleta slate monocromática sem tokens customizados, sem fontes customizadas e sem animações. O sistema precisava ser atualizado para o design system "Minimalist Modern": Electric Blue gradient, tipografia dual-font, componentes com personalidade visual.

## 2. Escopo
- Shell: Sidebar + AppLayout + LoginPage
- Dashboard: StatCard, BarChart, rankings
- Páginas de listagem: Books, Users, Loans, Categories (incluindo modais)
- Badges/UI atoms: LoanStatusBadge, QuantityBadge, RoleBadge

## 3. Requisitos funcionais
- RF01: Tokens de design centralizados em tailwind.config.js + CSS custom properties
- RF02: Fontes Google Fonts carregadas via preconnect em index.html (Calistoga, Inter, JetBrains Mono)
- RF03: Sidebar com fundo escuro (#0F172A), nav ativa com gradient pill Electric Blue, avatar com initials + pulsing status dot
- RF04: LoginPage com card centralizado, headline Calistoga, botão gradient com ArrowRight
- RF05: PageHeader component reutilizável (badge + título Calistoga + slot de ações)
- RF06: StatCard com ícone gradient, hover lift, shadow-accent
- RF07: BarChart com barras gradient e label monospace
- RF08: Botões primários com gradient from-accent to-accent-secondary em todas as páginas
- RF09: Tabelas com bg-card, border-border, shadow-md, hover:bg-accent/[0.02]
- RF10: Modais com backdrop-blur-sm, título Calistoga, inputs com ring-accent focus
- RF11: Badges (Role, LoanStatus, Quantity) com bordas e paleta refinada
- RF12: framer-motion: LoginPage card entrance + Dashboard stats stagger

## 4. Requisitos não-funcionais
- Suite de testes existente 100% passando após mudança
- Zero breaking changes na lógica (apenas classes CSS)
- WCAG AA mantido (contraste > 4.5:1 em todos textos)

## 5. Decisões técnicas
- framer-motion instalado no container Docker (volume separado frontend_node_modules)
- cn() utility criada em src/lib/cn.ts usando clsx + tailwind-merge
- PageHeader.tsx novo componente reutilizável registrado em COMPONENTS.md
