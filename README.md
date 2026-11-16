# The Road So Far — Blog Público

Blog pessoal de viagens construído com **Next.js 14** (frontend) + **NestJS** (backend), hospedado na Hostinger.

---

## Arquitetura

```
theroadsofar/
├── backend/          NestJS TypeScript — API REST (porta 3001)
│   ├── src/
│   │   ├── modules/  auth, users, articles, media, comments, scheduler, audit
│   │   ├── common/   guards, filters, interceptors, pipes
│   │   ├── config/   typeorm, env validation
│   │   └── migrations/
│   └── Dockerfile
├── frontend/         Next.js 14 App Router (porta 3000)
│   ├── src/app/      rotas públicas (/, /artigos/[slug], /sobre, etc.)
│   ├── src/lib/      api client, store, utils
│   └── Dockerfile
└── docker-compose.yml
```

---

## Pré-requisitos

- Node.js 20+
- MySQL 8.0+
- npm 10+
- Docker + Docker Compose (opcional, para dev containerizado)

---

## Instalação — Desenvolvimento local

### 1. Backend

```bash
cd backend
# O .env já vem configurado para o MySQL do Docker em 127.0.0.1:3302
docker compose up -d db     # (na raiz do projeto) sobe só o MySQL na porta 3302

npm install
npm run migration:run:dev   # cria as tabelas + admin (admin@theroadsofar.com.br / Admin@2025!)
npm run start:dev           # hot-reload em http://localhost:3001
```

### 2. Frontend

```bash
cd frontend
# Crie .env.local com: NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1

npm install
npm run dev             # http://localhost:3000
```

### 3. Com Docker

```bash
# Na raiz do projeto
cp backend/.env.example backend/.env
# Edite backend/.env

docker compose up -d
# Backend: http://localhost:3001
# Frontend (opcional, perfil frontend): docker compose --profile frontend up
```

---

## Frontend (layout de terror)

O site público reproduz o layout do projeto *frontwork*, agora em Next.js 14 (App Router).

| Rota | Página |
|---|---|
| `/` (`/?cat=Contos`) | Home com destaque e filtro por categoria |
| `/artigo/[slug]` | Dossiê do artigo (leitura exige login) |
| `/login` | Entrar / Registrar |
| `/perfil` | Perfil do leitor |
| `/livros`, `/mapa`, `/mapa/[slug]`, `/relatos` | Livros, Arquivo de Casos, Quadro de investigação, Envio de relato |
| `/sobre`, `/contato`, `/termos`, `/privacidade`, `/cookies` | Institucionais |

As categorias do menu são: **Contos, Lendas Urbanas, Cinema, Relatos Reais, Análises, Livros** —
use exatamente esses nomes no campo *Categoria* do painel admin.

Ainda sem backend (aparecem com o visual, mas avisam que não estão disponíveis): curtidas,
envio de relatos, foto de perfil, recuperação de senha por e-mail, evidências/linha do tempo do dossiê
e progressão do leitor.

---

## Conectar no DBeaver (banco local)

Nova conexão → **MySQL**:

| Campo | Valor |
|---|---|
| Host | `127.0.0.1` (evite `localhost` no Windows) |
| Porta | `3302` |
| Banco | `theroadsofar` |
| Usuário / Senha | `trsf_user` / `trsf9180` (ou `root` / `trsf9180`) |

Em **Driver properties**: `allowPublicKeyRetrieval=true` e `useSSL=false`.

---

## Variáveis de ambiente — Backend

| Variável | Descrição | Obrigatório |
|---|---|---|
| `DB_HOST` | Host MySQL | ✓ |
| `DB_PORT` | Porta MySQL | ✓ |
| `DB_NAME` | Nome do banco | ✓ |
| `DB_USERNAME` | Usuário MySQL (`DB_USER` também é aceito) | ✓ |
| `DB_PASSWORD` | Senha MySQL | ✓ |
| `JWT_SECRET` | Secret JWT (mín. 32 chars) | ✓ |
| `JWT_REFRESH_SECRET` | Secret do refresh token | ✓ |
| `JWT_EXPIRES_IN` | Expiração do access token | padrão: `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Expiração do refresh token | padrão: `7d` |
| `UPLOAD_DIR` | Diretório de uploads | padrão: `./uploads` |
| `CORS_ORIGINS` | Origens permitidas (vírgula) | ✓ em produção |
| `NODE_ENV` | `development` \| `production` | ✓ |

---

## Migrations

```bash
# Gerar nova migration
npm run migration:generate -- src/migrations/NomeDaMigration

# Aplicar migrations pendentes
npm run migration:run:dev   # local, direto do TypeScript
npm run migration:run       # produção, a partir do dist/ (rode npm run build antes)

# Reverter última migration
npm run migration:revert
```

---

## Scripts disponíveis — Backend

| Script | Descrição |
|---|---|
| `npm run start:dev` | Desenvolvimento com hot-reload |
| `npm run build` | Compila TypeScript |
| `npm run start:prod` | Inicia em modo produção |
| `npm run migration:run` | Aplica migrations |
| `npm run migration:generate` | Gera migration a partir de entidades |
| `npm run type-check` | Verifica tipos TypeScript |
| `npm run lint` | ESLint |

---

## API — Endpoints principais

Base URL: `/api/v1`

### Público (sem autenticação)
- `GET /articles` — lista artigos publicados
- `GET /articles/:slug` — artigo por slug
- `POST /auth/register` — cadastro
- `POST /auth/login` — login
- `GET /comments/:articleId` — comentários

### Admin (requer JWT + role ADMIN)
- `GET /articles/admin/all` — todos os artigos (qualquer status)
- `POST /articles` — criar artigo
- `PUT /articles/:id` — atualizar artigo
- `DELETE /articles/:id` — excluir (soft delete)
- `POST /media/upload` — upload de imagem
- `GET /media` — listar arquivos

Documentação Swagger disponível em `http://localhost:3001/api/docs` (apenas em desenvolvimento).

---

## Segurança

- ✅ HTTPS obrigatório em produção
- ✅ JWT com access token (15min) + refresh token com hash SHA-256
- ✅ BCrypt (12 rounds) para senhas
- ✅ Sanitização HTML com allowlist
- ✅ Validação de magic bytes em uploads
- ✅ Rate limiting: login (5/5min), comentários (10/min)
- ✅ Helmet.js com CSP configurado
- ✅ CORS restrito por domínio em produção
- ✅ Soft delete — dados nunca apagados permanentemente
- ✅ Logs de auditoria com IPs anonimizados
- ✅ Sem código admin no bundle público

---

## LGPD

- Tabelas `users` e `user_profiles` separadas
- Campos de consentimento (`consent_terms_at`, `consent_privacy_at`)
- Soft delete com `deleted_at`
- Logs de auditoria com anomimização de IP
- Usuário pode solicitar exclusão de dados (endpoint `/users/me` DELETE)

---

## Hostinger — Deploy em produção

Ver [DEPLOY.md](./DEPLOY.md) para guia completo de deploy na Hostinger.
