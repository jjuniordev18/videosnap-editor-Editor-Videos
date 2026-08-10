APLICATIVO PARA CARREGADORES DE CARROS ELETRICOS TODOS OS MODELOS CRIAR


skill mcp agentes para antigravity


# AGENTS.md — ChargeMap Brasil

## Projeto
App de mapeamento de carregadores de veículos elétricos no Brasil.
Fase atual: MVP 100% gratuito.

## Stack
- Backend: Node.js + NestJS + TypeScript + Prisma + PostgreSQL/PostGIS
- Mobile: Flutter
- Admin Web: React + Vite + TailwindCSS
- Banco: Supabase Free Tier (PostgreSQL + PostGIS)
- Mapas: Leaflet + OpenStreetMap (web) / Mapbox free tier (mobile)

## Regras
- NÃO usar nenhum serviço pago
- Comentários em português
- TypeScript com strict mode
- Seguir estrutura de pastas definida
- Sempre gerar código funcional e testável
- Usar ESLint + Prettier no backend
- Seguir LGPD para dados de usuários

## Estrutura de pastas
chargemap-brasil/
├── backend/          # API NestJS
├── mobile/           # App Flutter
├── admin-web/        # Painel React
└── .github/          # CI/CD

## Ordem de implementação
1. Backend (API + banco)
2. Script ETL (importação de dados)
3. App Mobile (Flutter)
4. Painel Admin (React)
5. Deploy