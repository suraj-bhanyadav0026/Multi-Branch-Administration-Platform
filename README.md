# 🚀 GogaTrack — Smart Hotel, Restaurant & Sweet Shop Business Management System

A complete, production-grade SaaS platform for managing hotels, restaurants, dhabas, sweet shops, bakeries, and food businesses. Built to help business owners understand their **real profit**, control costs, manage inventory, monitor employees, reduce waste, and make better business decisions.

---

## 🎯 Problem Statement

Many food business owners like hotel/sweet shop operators purchase raw materials daily (milk, sugar, flour, oil, etc.) and pay salaries, electricity bills, transport costs, and maintenance charges. Despite generating daily sales, there is **no proper system** to determine:

- Total business expenses
- Actual monthly profit
- Product-wise profit margins
- Inventory wastage and losses
- Employee salary tracking
- Customer credit (Udhaar) management

**GogaTrack** solves all of these problems with a modern, real-time business intelligence platform.

---

## ✨ Features

### Core Modules
| Module | Description |
|--------|-------------|
| **📊 Dashboard** | Real-time daily/monthly financials, top products, profit margins, low-stock alerts |
| **🛒 POS (Sales)** | Point-of-sale with order logging, payment channels, customer credit, print-ready invoices |
| **📦 Inventory** | Raw material tracking, safety stock monitoring, low-stock alerts, moving average pricing |
| **💰 Expenses** | Operational expense registry for rent, utilities, salaries, maintenance |
| **🧑‍🍳 Recipe Builder** | Ingredient-based recipe costing, labor/utility overhead, profitability index |
| **📅 Production Planning** | Batch scheduling, raw material forecasting, yield variance tracking |
| **🗑️ Waste Tracker** | Spoilage, burnt product, and expiry loss auditing |
| **👥 Staff & Payroll** | Employee roster, daily attendance, salary disbursement with auto-expense logging |
| **📒 Customer Credit** | Udhaar book ledger, outstanding balance tracking, repayment logging |
| **🚛 Vendor Ledger** | Supplier management, outstanding balance tracking, payment logging |
| **🤖 AI Insights** | Demand forecasting, smart purchase recommendations, business health scoring |
| **🏢 Multi-Branch** | Branch management, consolidated financials, revenue share comparison |

### Platform Features
- 🔐 **JWT Authentication** with role-based access (Owner, Manager, Cashier, Worker)
- 🔔 **Real-time Notifications** for low stock, expiry alerts, and AI-driven warnings
- 📱 **Responsive Design** — works on desktop, tablet, and mobile
- 🌑 **Premium Dark Mode UI** with glassmorphism and micro-animations
- 🐳 **Docker-ready** for one-command deployment

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4 |
| **Backend** | Node.js, Express 5, TypeScript |
| **Database** | SQLite via Prisma v7 (with better-sqlite3 adapter) |
| **Auth** | JWT (jsonwebtoken + bcryptjs) |
| **Charts** | Recharts |
| **Icons** | Lucide React |
| **Deployment** | Docker, Docker Compose |

---

## 📁 Project Structure

```
Bhan Analytics/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma          # Database schema (17 models)
│   │   ├── seed.ts                # Demo data seeder
│   │   └── migrations/            # Migration history
│   ├── src/
│   │   ├── app.ts                 # Express app configuration
│   │   ├── index.ts               # Server entry point
│   │   ├── middleware/
│   │   │   └── auth.middleware.ts  # JWT auth & role guards
│   │   ├── routes/
│   │   │   ├── auth.routes.ts     # Login, Register, User CRUD
│   │   │   ├── dashboard.routes.ts# Metrics & charts
│   │   │   ├── sales.routes.ts    # POS & sales orders
│   │   │   ├── inventory.routes.ts# Stock management
│   │   │   ├── recipe.routes.ts   # Recipe builder & products
│   │   │   ├── production.routes.ts# Production planning
│   │   │   ├── expense.routes.ts  # Expense registry
│   │   │   ├── waste.routes.ts    # Waste & loss tracking
│   │   │   ├── employee.routes.ts # Staff & attendance
│   │   │   ├── customer.routes.ts # Udhaar credit ledger
│   │   │   ├── vendor.routes.ts   # Supplier management
│   │   │   ├── ai.routes.ts       # AI forecasting & health
│   │   │   ├── branch.routes.ts   # Multi-branch management
│   │   │   └── notifications.routes.ts
│   │   └── services/
│   │       └── db.service.ts      # Prisma client setup
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx                # Router with auth guards
│   │   ├── main.tsx               # Entry point with AuthProvider
│   │   ├── index.css              # Global styles & fonts
│   │   ├── context/
│   │   │   └── AuthContext.tsx     # JWT session management
│   │   ├── components/
│   │   │   └── Layout.tsx         # Sidebar + top-bar + notifications
│   │   ├── pages/
│   │   │   ├── Login.tsx          # Auth login/register
│   │   │   ├── Dashboard.tsx      # Financial overview
│   │   │   ├── Sales.tsx          # POS interface
│   │   │   ├── Inventory.tsx      # Stock management
│   │   │   ├── Expenses.tsx       # Expense registry
│   │   │   ├── Recipes.tsx        # Recipe builder
│   │   │   ├── ProductionPlanning.tsx
│   │   │   ├── WasteTracker.tsx   # Spoilage auditing
│   │   │   ├── Employees.tsx      # Staff & payroll
│   │   │   ├── CustomerCredits.tsx# Udhaar book
│   │   │   ├── Vendors.tsx        # Supplier ledger
│   │   │   ├── AIInsights.tsx     # AI analytics
│   │   │   └── Branches.tsx       # Multi-branch HQ
│   │   └── services/
│   │       └── api.ts             # API client (all endpoints)
│   ├── Dockerfile
│   └── package.json
│
├── docker-compose.yml
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js v20+
- npm v10+

### 1. Clone & Install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Setup Database

```bash
cd backend
npx prisma migrate dev --name init
npx prisma db seed   # Seeds demo data
```

### 3. Start Development Servers

```bash
# Terminal 1: Backend (port 5001)
cd backend
npm run dev

# Terminal 2: Frontend (port 5173)
cd frontend
npm run dev
```

### 4. Access the App
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5001/api/v1
- **Health Check**: http://localhost:5001/health

### Default Login (after seeding)
```
Username: admin
Password: admin123
```

---

## 🐳 Docker Deployment

```bash
# Build and run both services
docker-compose up --build -d

# Access
# Frontend: http://localhost:3000
# Backend:  http://localhost:5001
```

---

## 📊 Database Schema

The Prisma schema defines **17 interconnected models**:

- `Branch`, `User` — Multi-tenant with role-based access
- `Product`, `Category`, `Recipe`, `RecipeIngredient` — Menu & recipe engine
- `Inventory`, `InventoryTransaction` — Stock tracking with moving averages
- `SalesOrder`, `SalesOrderItem` — POS transactions
- `Expense` — Operational cost tracking
- `Vendor`, `VendorPayment` — Supplier management
- `Customer`, `CustomerCredit`, `CustomerPayment` — Udhaar ledger
- `Employee`, `Attendance`, `SalaryPayment` — HR & payroll
- `ProductionPlan`, `ProductionPlanItem` — Batch production scheduling
- `WasteLog`, `ExpiryLog` — Spoilage & waste auditing
- `Notification`, `ActivityLog` — Alerts & audit trail

---

## 🔑 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | User login |
| POST | `/auth/register` | Owner registration |
| GET | `/dashboard/metrics` | Daily/monthly financials |
| GET/POST | `/sales` | Sales order CRUD |
| GET/POST | `/inventory` | Inventory management |
| GET/POST | `/expenses` | Expense registry |
| GET/POST | `/recipes` | Recipe builder |
| GET/POST | `/production` | Production planning |
| GET/POST | `/waste` | Waste tracking |
| GET/POST | `/employees` | Staff management |
| GET/POST | `/customers` | Customer credit |
| GET/POST | `/vendors` | Vendor ledger |
| GET | `/ai/forecast` | Demand forecasting |
| GET | `/ai/recommendations` | Purchase suggestions |
| GET | `/ai/health` | Business health score |
| GET/POST | `/branches` | Branch management |
| GET | `/notifications` | Alert center |

All endpoints (except auth) require `Authorization: Bearer <token>` header.

---

## 👤 Role-Based Access

| Role | Access |
|------|--------|
| **OWNER** | Full access to all modules including AI, branches, and user management |
| **MANAGER** | Dashboard, Sales, Inventory, Expenses, Production, Waste, Staff, Customers, Vendors |
| **CASHIER** | POS (Sales), Waste Tracker, Customer Credit |
| **WORKER** | Limited view access |

---

## 📝 License

This project is built for educational and portfolio purposes.

---

**Built with ❤️ by Bhan Analytics**
