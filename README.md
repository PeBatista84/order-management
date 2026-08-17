# Order Management API

![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=flat&logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=flat&logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat&logo=docker&logoColor=white)

API REST de gerenciamento de pedidos com processamento assíncrono via fila de mensageria. O projeto foi desenvolvido para explorar na prática conceitos como arquitetura em camadas, filas com BullMQ e persistência de dados com Prisma ORM.

## Visão geral

Quando um pedido é criado, ele é salvo no banco com status `PENDING` e automaticamente enfileirado para processamento. Um worker consome a fila de forma assíncrona, atualizando o status para `PROCESSING` e depois `COMPLETED` — sem bloquear a resposta da API.

```
POST /orders
     ↓
Salva no PostgreSQL (PENDING)
     ↓
Adiciona na fila (BullMQ + Redis)
     ↓
Worker processa em segundo plano
     ↓
Status atualizado para COMPLETED
```

## Tecnologias

- **NestJS** + **TypeScript** — estrutura modular com injeção de dependência
- **Prisma ORM** + **PostgreSQL** — persistência de dados
- **BullMQ** + **Redis** — fila de mensageria para processamento assíncrono
- **Docker Compose** — orquestração do banco e do Redis
- **Jest** — testes automatizados

## Como rodar

**Pré-requisitos:** Node.js e Docker instalados.

```bash
# Clone o repositório
git clone https://github.com/PeBatista84/order-management.git
cd order-management

# Instale as dependências
npm install

# Suba o PostgreSQL e o Redis
docker compose up -d

# Configure as variáveis de ambiente
cp .env.example .env

# Rode as migrations
npx prisma migrate dev

# Inicie o servidor
npm run start:dev
```

A API estará disponível em `http://localhost:3000`.

## Endpoints

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/orders` | Cria um novo pedido |
| `GET` | `/orders` | Lista todos os pedidos |
| `PATCH` | `/orders/:id/status` | Atualiza o status de um pedido |

## Exemplos

**Criar um pedido**
```http
POST /orders
Content-Type: application/json

{
  "description": "Pedido de equipamentos"
}
```

```json
{
  "id": "ba8382e2-e08f-4255-aa02-361f7654b211",
  "description": "Pedido de equipamentos",
  "status": "PENDING",
  "createdAt": "2026-06-12T03:47:15.279Z",
  "updatedAt": "2026-06-12T03:47:15.279Z"
}
```

**Listar pedidos**
```http
GET /orders
```

```json
[
  {
    "id": "ba8382e2-e08f-4255-aa02-361f7654b211",
    "description": "Pedido de equipamentos",
    "status": "COMPLETED",
    "createdAt": "2026-06-12T03:47:15.279Z",
    "updatedAt": "2026-06-12T03:47:18.310Z"
  }
]
```

## Testes

```bash
npm run test
```

7 testes cobrindo o service e o controller, com mocks do Prisma e da fila para isolamento total.

## Variáveis de ambiente

Crie um arquivo `.env` na raiz com:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/orders_db"
```

## Estrutura do projeto

```
src/
├── orders/
│   ├── orders.controller.ts   # Rotas e entrada de dados
│   ├── orders.service.ts      # Regras de negócio e fila
│   ├── orders.processor.ts    # Worker de processamento
│   ├── orders.module.ts       # Módulo de pedidos
│   └── order.interface.ts     # Tipagem do pedido
├── prisma.service.ts          # Conexão com o banco
└── main.ts                    # Entrypoint
```
