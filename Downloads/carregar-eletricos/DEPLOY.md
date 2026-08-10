# Guia de Deploy - ChargeMap Brasil

## Pre-requisitos

- Conta no GitHub
- Conta no [Supabase](https://supabase.com) (Free Tier)
- Conta no [Railway](https://railway.app) ou [Render](https://render.com) (Free Tier)
- Conta no [Firebase](https://firebase.google.com) (Free Tier)

---

## 1. Banco de Dados (Supabase)

### 1.1 Criar Projeto

1. Acesse [supabase.com](https://supabase.com) e faca login
2. Clique em **New Project**
3. Preencha:
   - **Organization**: crie uma nova
   - **Project name**: `chargemap`
   - **Database Password**: gere uma senha forte
   - **Region**: `South America (Sao Paulo)` ou mais proxima
4. Aguarde o projeto ser criado (~2 min)

### 1.2 Habilitar PostGIS

1. No painel, va em **Database** > **Extensions**
2. Busque por `postgis`
3. Clique em **Enable**

### 1.3 Copiar URL de Conexao

1. Va em **Settings** > **Database**
2. Copie a **URI** (formato: `postgresql://postgres:SENHA@db.REF.supabase.co:5432/postgres`)

---

## 2. Backend (NestJS)

### 2.1 Railway (Recomendado)

1. Acesse [railway.app](https://railway.app)
2. Clique em **New Project** > **Deploy from GitHub repo**
3. Selecione o repositorio `carregar-eletricos`
4. Selecione a pasta `backend`
5. Railway detecta o Dockerfile automaticamente
6. Adicione as **Environment Variables**:

| Variavel | Valor |
|----------|-------|
| `DATABASE_URL` | `postgresql://postgres:SENHA@db.REF.supabase.co:5432/postgres` |
| `JWT_SECRET` | `cole-um-secret-aqui` (ou gere com `openssl rand -base64 32`) |
| `NODE_ENV` | `production` |
| `PORT` | `3000` |

7. O deploy acontece automaticamente
8. Acesse a URL fornecida pelo Railway

### 2.2 Render (Alternativa)

1. Acesse [render.com](https://render.com)
2. Clique em **New** > **Web Service**
3. Conecte seu repositorio GitHub
4. Configure:
   - **Name**: `chargemap-api`
   - **Runtime**: Docker
   - **Dockerfile**: `Dockerfile` (na pasta backend)
   - **Root Directory**: `backend`
5. Adicione as mesmas environment variables do Railway
6. Clique em **Create Web Service**

### 2.3 Rodar Migrations

O Dockerfile ja executa `prisma migrate deploy` automaticamente ao iniciar.

Para rodar manualmente via CLI do Railway:
```bash
railway run npx prisma migrate deploy
```

### 2.4 Rodar Seed (Opcional)

```bash
railway run npx prisma db seed
```

---

## 3. Admin Web (Firebase Hosting)

### 3.1 Criar Projeto Firebase

1. Acesse [console.firebase.google.com](https://console.firebase.google.com)
2. Clique em **Add project**
3. Nome: `chargemap-admin`
4. Desative Google Analytics (opcional, para manter gratuito)
5. Clique em **Create project**

### 3.2 Habilitar Hosting

1. No painel do projeto, va em **Hosting**
2. Clique em **Get started**
3. Configure:
   - **Public directory**: `dist`
   - **Single-page app**: Sim
4. Nao precisa finalizar (sera feito pelo GitHub Actions)

### 3.3 Configurar Deploy via GitHub Actions

1. No Firebase Console, va em **Project Settings** > **Service accounts**
2. Clique em **Generate new private key**
3. Abra o JSON copie o conteudo
4. No GitHub, va em **Settings** > **Secrets and variables** > **Actions**
5. Crie os seguintes secrets:

| Secret | Valor |
|--------|-------|
| `FIREBASE_SERVICE_ACCOUNT` | Conteudo do JSON gerado |
| `FIREBASE_PROJECT_ID` | ID do projeto Firebase |

---

## 4. GitHub Actions

### 4.1 Configurar Secrets

No repositorio GitHub, va em **Settings** > **Secrets and variables** > **Actions**:

| Secret | Descricao |
|--------|-----------|
| `DATABASE_URL` | URL do Supabase |
| `JWT_SECRET` | Secret para JWT |
| `RAILWAY_TOKEN` | Token do Railway (Settings > Tokens) |
| `RAILWAY_SERVICE` | Nome do servico no Railway |
| `FIREBASE_SERVICE_ACCOUNT` | JSON da service account |
| `FIREBASE_PROJECT_ID` | ID do projeto Firebase |

### 4.2 Workflows Configurados

| Workflow | Arquivo | Trigger |
|----------|---------|---------|
| Deploy Backend | `deploy-backend.yml` | Push em `backend/` |
| Deploy Admin Web | `deploy-admin-web.yml` | Push em `admin-web/` |
| ETL Semanal | `etl-cron.yml` | Toda segunda 3h (cron) |

### 4.3 Testar Workflows

Para testar manualmente, va em **Actions** > selecione o workflow > **Run workflow**

---

## 5. Deploy Manual (Alternativa)

### Backend

```bash
cd backend
npm run build
npx prisma migrate deploy
npm run start:prod
```

### Admin Web

```bash
cd admin-web
npm install
npm run build
# Upload da pasta dist/ para hospedagem estatica
```

---

## 6. Variaveis de Ambiente

### Backend (.env)

```env
DATABASE_URL="postgresql://postgres:SENHA@db.REF.supabase.co:5432/postgres?schema=public"
JWT_SECRET="seu-secret-aqui"
NODE_ENV=production
PORT=3000
```

### Admin Web (opcional)

O admin web precisa da URL da API. Configure em `src/services/api.ts`:

```typescript
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
});
```

Para build com variavel:
```bash
VITE_API_URL=https://sua-api.up.railway.app npm run build
```

---

## 7. Verificacao Pos-Deploy

### Backend
- [ ] Acessar `/api/v1/stations` - deve retornar estacoes
- [ ] Criar usuario via `/api/v1/auth/register`
- [ ] Login via `/api/v1/auth/login`

### Admin Web
- [ ] Acessar a URL do Firebase
- [ ] Fazer login com usuario admin
- [ ] Visualizar dashboard
- [ ] Criar/editar estacao

### ETL
- [ ] Verificar workflow ETL no GitHub Actions
- [ ] Checar se dados foram importados no Supabase

---

## 8. Limites Free Tier

| Servico | Limite |
|---------|--------|
| Supabase | 500MB DB, 1GB storage, 50k usuarios |
| Railway | $5 creditos/mes (aprox 500h) |
| Render | 750h/mes, 512MB RAM |
| Firebase Hosting | 10GB storage, 360MB/day transfer |

---

## 9. URLs de Exemplo

Apos deploy, suas URLs serao:

- **Backend**: `https://chargemap-api.up.railway.app`
- **Admin Web**: `https://chargemap-admin.web.app`
- **API Docs**: `https://chargemap-api.up.railway.app/api/v1/stations`
