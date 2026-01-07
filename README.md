# Opal-POS 🏪

Enterprise Point of Sale System - Full Stack Monorepo

## 📁 Project Structure

```
opal-pos/
├── frontend/          # Next.js 15 + React + TailwindCSS
│   ├── app/          # App Router pages
│   ├── components/   # React components
│   ├── lib/          # API client, store
│   └── package.json
│
├── backend/           # NestJS + PostgreSQL + Redis
│   ├── src/
│   │   ├── modules/  # Business logic (product, cart, order, etc.)
│   │   ├── infra/    # Infrastructure (Redis, Queue)
│   │   ├── common/   # Shared utilities
│   │   └── main.ts
│   └── package.json
│
├── docker-compose.yml # PostgreSQL + Redis
├── package.json       # Root workspace config
└── README.md
```

---

## 🚀 Quick Start

### 1. Start Infrastructure (Docker)
```bash
cd opal-pos
docker-compose up -d
```

This starts:
- **PostgreSQL** on port 5432
- **Redis** on port 6379
- **Redis Commander** (UI) on port 8081

### 2. Install Dependencies
```bash
# Install all dependencies (both frontend + backend)
npm install
```

### 3. Configure Environment

**Backend** (`backend/.env`):
```bash
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=opal_pos

REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

PORT=3000
NODE_ENV=development
```

**Frontend** (`frontend/.env.local`):
```bash
NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
```

### 4. Run Development

**Option 1: Run both together**
```bash
npm run dev
```

**Option 2: Run separately**
```bash
# Terminal 1 - Backend
cd backend && npm run start:dev

# Terminal 2 - Frontend
cd frontend && npm run dev
```

### 5. Access

- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:3000
- **API Docs**: http://localhost:3000/api/docs
- **Redis UI**: http://localhost:8081

---

## 🔥 Features

### Frontend (Next.js)
- Product search with barcode scanning
- Real-time cart management
- Multiple payment methods (Cash, Card, QR, Voucher)
- Receipt generation (thermal printer format)
- Zustand state management
- Responsive design with TailwindCSS

### Backend (NestJS)
- Product catalog with SKU/Barcode support
- Shopping cart with real-time totals
- Order processing with payment integration
- User management (Admin, Manager, Cashier)
- **Redis caching** for performance
- **Distributed locking** for stock updates
- **Rate limiting** for API protection
- **Session management** via Redis
- **Pub/Sub** for real-time events

---

## 🗄️ Database Schema

```
products      - Product catalog (id, sku, barcode, name, price, stock)
carts         - Shopping carts (id, sessionId, items, totals)
cart_items    - Cart line items (cartId, productSku, quantity, price)
orders        - Orders (id, orderNumber, status, payment, totals)
order_items   - Order line items (orderId, productSku, quantity, price)
users         - System users (id, username, role, status)
```

---

## 🔧 Redis Usage

### 1. Caching
```typescript
// Cache product for 1 hour
await redisService.set('product:123', product, { ttl: 3600 });

// Get with cache-aside pattern
const product = await redisService.getOrSet(
  'product:123',
  () => fetchFromDatabase(),
  { ttl: 3600 }
);
```

### 2. Distributed Locking
```typescript
// Acquire lock for stock update
const lockId = await redisService.acquireLock('product:stock:lock:123', 10);

try {
  // Update stock
  await updateStock();
} finally {
  // Release lock
  await redisService.releaseLock('product:stock:lock:123', lockId);
}
```

### 3. Rate Limiting
```typescript
// Check rate limit (100 requests per minute)
const { allowed, remaining } = await redisService.checkRateLimit(
  'user:123',
  100,
  60
);
```

### 4. Session Management
```typescript
// Store session
await redisService.setSession(sessionId, { userId, cartId }, 86400);

// Get session
const session = await redisService.getSession(sessionId);
```

### 5. Pub/Sub Events
```typescript
// Publish stock update
await redisService.publish('product:stock:update', {
  productId: '123',
  newStock: 50
});

// Subscribe to updates
await redisService.subscribe('product:stock:update', (data) => {
  console.log('Stock updated:', data);
});
```

---

## 📊 Transaction Flow

```
1. Customer → Cashier scans product
   └→ Frontend: ProductSearch → API: findBySku/findByBarcode

2. System adds to cart
   └→ Frontend: addItem() → CartService.addItem()
      ├→ Check stock (cached)
      ├→ Calculate totals
      └→ Update Redis cache

3. Customer pays
   └→ Frontend: PaymentModal → OrderService.processPayment()
      ├→ Acquire distributed lock
      ├→ Deduct stock (with cache invalidation)
      ├→ Publish stock update event
      └→ Release lock

4. Print receipt
   └→ ReceiptService.generateReceipt()
```

---

## 🧪 Testing

```bash
# Backend tests
cd backend
npm run test
npm run test:e2e
npm run test:cov

# Frontend tests (if added)
cd frontend
npm run test
```

---

## 🏗️ Build for Production

```bash
# Build both frontend and backend
npm run build

# Run production
cd backend && npm run start:prod
cd frontend && npm run start
```

---

## 📦 Deployment

### Docker Deployment
```bash
docker-compose up -d
```

### Manual Deployment
1. Set up PostgreSQL database
2. Set up Redis instance
3. Configure environment variables
4. Run migrations: `npm run migration:run`
5. Build & start backend
6. Build & start frontend

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 15, React 19, TailwindCSS, Zustand, Axios |
| **Backend** | NestJS 10, TypeORM, PostgreSQL |
| **Cache** | Redis 7, Bull Queue |
| **API Docs** | Swagger/OpenAPI |
| **Language** | TypeScript 5 |

---

## 📝 License

MIT License - Free to use for portfolio!

---

## 👨‍💻 Author

**Aniruth Ketsakul** - FullStack Developer

Portfolio: [aniruth.dev](https://aniruth.dev)
GitHub: [@AniruthXIE](https://github.com/AniruthXIE)
