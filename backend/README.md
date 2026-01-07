# Opal-POS

Enterprise Point of Sale System for Retail Chains - Built with NestJS

## 🏪 Features

- **Product Management**: Full CRUD for products with SKU/Barcode support
- **Shopping Cart**: Add, update, remove items with real-time totals
- **Order Processing**: Create orders from carts, process payments, handle refunds
- **Multiple Payment Methods**: Cash, Card, QR Code, Voucher
- **Receipt Generation**: Thermal printer-friendly text receipts
- **User Management**: Admin, Manager, Cashier roles with authentication
- **Stock Management**: Automatic stock updates on orders
- **Low Stock Alerts**: Track products running low on inventory

## 🛠️ Tech Stack

- **Framework**: NestJS 10.x
- **Database**: PostgreSQL with TypeORM
- **Cache/Queue**: Redis with Bull
- **API Documentation**: Swagger/OpenAPI
- **Validation**: class-validator
- **Language**: TypeScript 5.x

## 📋 Prerequisites

- Node.js 18.x+
- PostgreSQL 14.x+
- Redis 7.x+

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Update .env with your configuration

# Run database migrations
npm run migration:run

# Start development server
npm run start:dev

# API Documentation available at
# http://localhost:3000/api/docs
```

## 📁 Project Structure

```
src/
├── modules/
│   ├── product/      # Product catalog management
│   ├── cart/         # Shopping cart operations
│   ├── order/        # Order processing
│   ├── payment/      # Payment gateway integration
│   ├── receipt/      # Receipt generation
│   └── user/         # User authentication & authorization
├── common/           # Shared utilities
├── config/           # Configuration files
├── database/         # Database configuration
└── infra/            # Infrastructure services
```

## 🔐 API Endpoints

### Products
- `POST /api/v1/products` - Create product
- `GET /api/v1/products` - List products (paginated)
- `GET /api/v1/products/:id` - Get product by ID
- `GET /api/v1/products/sku/:sku` - Find by SKU
- `GET /api/v1/products/barcode/:barcode` - Find by barcode
- `PUT /api/v1/products/:id` - Update product
- `DELETE /api/v1/products/:id` - Delete product

### Cart
- `POST /api/v1/cart` - Create cart
- `GET /api/v1/cart/:id` - Get cart
- `POST /api/v1/cart/:id/items` - Add item
- `PUT /api/v1/cart/:id/items/:sku` - Update quantity
- `DELETE /api/v1/cart/:id/items/:sku` - Remove item
- `DELETE /api/v1/cart/:id/clear` - Clear cart

### Orders
- `POST /api/v1/orders/from-cart/:cartId` - Create order from cart
- `GET /api/v1/orders/:id` - Get order
- `POST /api/v1/orders/:id/payment` - Process payment
- `POST /api/v1/orders/:id/complete` - Complete order
- `POST /api/v1/orders/:id/cancel` - Cancel order

### Payments
- `POST /api/v1/payments/cash` - Cash payment
- `POST /api/v1/payments/card` - Card payment
- `POST /api/v1/payments/qr` - QR code payment
- `POST /api/v1/payments/voucher` - Voucher payment
- `POST /api/v1/payments/refund` - Process refund

### Receipts
- `POST /api/v1/receipts/generate` - Generate receipt

### Users
- `POST /api/v1/users` - Create user
- `GET /api/v1/users` - List users
- `GET /api/v1/users/:id` - Get user
- `PUT /api/v1/users/:id` - Update user
- `DELETE /api/v1/users/:id` - Delete user

## 🧪 Testing

```bash
# Unit tests
npm run test

# Integration tests
npm run test:e2e

# Coverage report
npm run test:cov
```

## 🏗️ Build for Production

```bash
# Build
npm run build

# Start production server
npm run start:prod
```

## 📝 License

MIT License - feel free to use for your portfolio!

## 👨‍💻 Author

Aniruth Ketsakul - FullStack Developer
