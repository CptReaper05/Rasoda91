# 🍽️ Rasoda 91 - Restaurant Management System

> A modern, full-stack web application that revolutionizes restaurant operations with real-time order management, QR code ordering, and comprehensive analytics.

![Next.js](https://img.shields.io/badge/Next.js-16.0-black?style=flat&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat&logo=typescript)
![MySQL](https://img.shields.io/badge/MySQL-8.0-orange?style=flat&logo=mysql)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=flat&logo=prisma)

---

## 🎯 Problem Statement

Traditional restaurants struggle with:
- ❌ Manual order taking leading to errors
- ❌ Kitchen-waiter communication delays
- ❌ Inefficient table management
- ❌ Lack of real-time order tracking
- ❌ Poor analytics and reporting

## ✨ Our Solution

A comprehensive digital platform that transforms restaurant operations from customer ordering to kitchen management, providing seamless workflow automation and data-driven insights.

---

## 🚀 Key Features

### 👨‍🍳 For Kitchen Staff
- **Professional Kitchen Display System (KDS)**
  - Large, color-coded order cards (green → yellow → red based on urgency)
  - Live countdown timers for each order
  - One-click status updates (Start Cooking → Mark Ready)
  - Real-time order notifications
  - Filter views (All, New, Cooking)

### 🤵 For Waiters
- **Order Management Dashboard**
  - Assign orders to specific waiters
  - Track order status in real-time
  - Mark orders as served/completed
  - Professional bill generation with tax breakdown

### 📱 For Customers
- **QR Code Contactless Ordering**
  - Scan table QR code → Browse menu → Order directly
  - No waiter needed for initial order
  - Session-based ordering (add more items anytime)
  - Table number pre-filled automatically
  
- **Online Table Reservations**
  - Book tables via website
  - Choose date, time slot, and party size
  - Instant confirmation notifications

### 📊 For Management
- **Advanced Analytics Dashboard**
  - Revenue trends (daily, weekly, monthly, quarterly)
  - Best-selling items with revenue breakdown
  - Peak hours analysis
  - Table performance metrics
  - Order status distribution
  
- **Excel Report Export**
  - One-click export to spreadsheet
  - Multiple sheets (Summary, Revenue, Best Sellers, Peak Hours, Tables)
  - Ready for further analysis

- **Complete Administrative Control**
  - Staff management (create users, assign roles)
  - Menu management (add/edit items, toggle availability)
  - Table management (QR code generation)
  - Reservation oversight
  - Settings configuration (tax, service charge, branding)

---

## 🏗️ Technical Architecture

### Frontend Layer
- **Framework**: Next.js 16 (React 19) with TypeScript
- **Styling**: Tailwind CSS for responsive, modern UI
- **State Management**: Zustand for cart management
- **Real-time**: Socket.IO client for live updates
- **UI Components**: Custom components with hot-toast notifications

### Backend Layer
- **API**: Next.js API Routes (RESTful architecture)
- **Authentication**: JWT-based auth with HTTP-only cookies
- **Authorization**: Role-Based Access Control (RBAC)
- **Real-time Server**: Socket.IO for bidirectional communication
- **File Generation**: XLSX library for Excel exports, QRCode for QR generation

### Database Layer
- **DBMS**: MySQL 8.0
- **ORM**: Prisma with type-safe queries
- **Schema**: 8 normalized tables with relations
- **Migrations**: Version-controlled schema changes

### Data Model
```
User (Staff) → manages → Orders
MenuItem → included in → OrderItem → belongs to → Order
Table → has → Orders & Reservations
Settings → configured by → Lead Manager
Reservation → booked by → Customers
```

---

## 🎭 User Roles & Permissions

| Role | Access |
|------|--------|
| **👔 Lead Manager** | Full system access, user management, settings |
| **📋 Manager** | Menu management, analytics, reservations, kitchen view |
| **👨‍🍳 Chef** | Kitchen Display System, order status updates |
| **🤵 Waiter** | Order management, billing, waiter dashboard |
| **👤 Customer** | Public menu, QR ordering, reservations (no login required) |

---

## 📦 Project Structure

```
restaurant-app/
├── app/
│   ├── (public routes)
│   │   ├── page.tsx              # Landing page
│   │   ├── menu/                 # Public menu + QR ordering
│   │   ├── cart/                 # Shopping cart
│   │   ├── contact/              # Contact + Reservations
│   │   ├── about/                # About page
│   │   └── receipt/[id]/         # Order receipt
│   ├── (staff routes)
│   │   ├── login/                # Staff authentication
│   │   ├── kds/                  # Kitchen Display System
│   │   ├── waiter/               # Waiter dashboard
│   │   ├── manager/              # Menu management
│   │   └── admin/                # Admin panel
│   ├── (management routes)
│   │   ├── analytics/            # Analytics dashboard
│   │   ├── reservations/         # Reservation management
│   │   └── settings/             # System configuration
│   └── api/                      # Backend API routes
│       ├── auth/                 # Authentication endpoints
│       ├── orders/               # Order CRUD
│       ├── kitchen/              # Kitchen-specific APIs
│       ├── waiter/               # Waiter operations
│       ├── reservations/         # Reservation APIs
│       ├── analytics/            # Analytics data
│       └── admin/                # Admin operations
├── lib/
│   ├── auth.ts                   # JWT utilities
│   ├── prisma.ts                 # Database client
│   └── store.ts                  # Client state management
├── prisma/
│   ├── schema.prisma             # Database schema
│   └── migrations/               # Database version history
└── server.js                     # Custom Node server with Socket.IO
```

---

## 🛠️ Tech Stack

### Core Technologies
- **Next.js 16** - React framework with App Router
- **TypeScript** - Type-safe development
- **MySQL** - Relational database
- **Prisma ORM** - Database toolkit
- **Socket.IO** - Real-time bidirectional communication

### UI/UX
- **Tailwind CSS** - Utility-first styling
- **React Hot Toast** - Elegant notifications
- **QRCode.react** - QR code generation

### Authentication & Security
- **JWT** - JSON Web Tokens
- **bcrypt** - Password hashing
- **HTTP-only cookies** - Secure token storage

### Data & Analytics
- **XLSX** - Excel file generation
- **Custom analytics engine** - Real-time calculations

---

## 📊 Database Schema

### Core Tables
- **User** - Staff accounts with roles and permissions
- **MenuItem** - Menu items with pricing and availability
- **Table** - Restaurant tables with QR codes
- **Order** - Customer orders with status tracking
- **OrderItem** - Individual items in orders
- **Reservation** - Table bookings with time slots
- **Settings** - System-wide configuration
- **Session tracking** - Customer dining sessions

### Key Relationships
- One-to-Many: Table → Orders, Order → OrderItems
- Many-to-One: OrderItem → MenuItem
- Optional: Order → Waiter assignment
- Indexed: Order status, session IDs, reservation dates

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- MySQL 8.0+
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd restaurant-app
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment**
```bash
# Create .env file
DATABASE_URL="mysql://user:password@localhost:3306/restaurant_db"
JWT_SECRET="your-super-secret-jwt-key-change-this"
```

4. **Setup database**
```bash
# Run migrations
npx prisma migrate dev

# Generate Prisma Client
npx prisma generate
```

5. **Create initial admin user** (via MySQL)
```sql
INSERT INTO User (id, email, password, name, role, isActive) 
VALUES (
  'admin001', 
  'admin@restaurant.com', 
  '$2b$10$hashed_password_here', -- Use bcrypt to hash 'password'
  'Admin User', 
  'LEAD_MANAGER', 
  true
);
```

6. **Start development server**
```bash
npm run dev
```

Visit `http://localhost:3000` 🎉

---

## 📖 Usage Guide

### For Customers
1. **Scan QR Code** on your table
2. Browse menu and add items to cart
3. Enter your name and phone
4. Place order → Goes to kitchen instantly
5. **Or book a table**: Visit Contact page → "Book a Table" tab

### For Kitchen Staff
1. Login as **Chef**
2. Access Kitchen Display System (`/kds`)
3. See new orders with timers
4. Click "Start Cooking" → "Mark Ready"

### For Waiters
1. Login as **Waiter**
2. View orders at `/waiter/orders`
3. Assign ready orders to yourself
4. Mark as served when delivered
5. Generate bills at `/waiter/billing`

### For Managers
1. Login as **Manager/Lead Manager**
2. **Manage Menu**: `/manager`
3. **View Analytics**: `/analytics`
4. **Handle Reservations**: `/reservations`
5. **Generate Reports**: Export to Excel from analytics

---

## 🔐 Default Login Credentials

**After setting up, create users via Admin panel:**

| Role | Typical Email | Initial Setup |
|------|--------------|---------------|
| Lead Manager | `admin@restaurant.com` | Create manually in database |
| Manager | Create via admin panel | - |
| Chef | Create via admin panel | - |
| Waiter | Create via admin panel | - |

---

## 🎨 Key Workflows

### Order Lifecycle
```
Customer (QR/Menu) 
  → Order Created (PENDING)
  → Kitchen (Start Cooking → PREPARING)
  → Kitchen (Mark Ready → READY)
  → Waiter (Serve → COMPLETED)
  → Waiter (Generate Bill)
```

### Reservation Flow
```
Customer (Contact Page)
  → Reservation Request (PENDING)
  → Manager Review
  → Confirm/Assign Table (CONFIRMED)
  → Day of reservation (SEATED)
  → After dining (COMPLETED)
```

---

## 🌟 Highlights

- **Real-time everything**: Orders, status changes, kitchen updates
- **Role-based security**: 4-tier access control
- **Mobile responsive**: Works on phones, tablets, desktops
- **Session persistence**: Customers can add items throughout meal
- **Professional billing**: Tax breakdown, itemization, total in words
- **Data-driven insights**: Comprehensive analytics with export
- **Contactless ordering**: Modern QR code experience
- **Scalable architecture**: Clean code, type-safe, maintainable

---

## 🔮 Future Enhancements

- [ ] Email/SMS notifications for reservations
- [ ] Payment gateway integration
- [ ] Multi-location support
- [ ] Mobile app (React Native)
- [ ] Advanced reporting (PDF invoices)
- [ ] Inventory management
- [ ] Customer loyalty program
- [ ] Integration with food delivery platforms

---

## 📜 License

This project is built for educational and portfolio purposes.

---

## 👨‍💻 Author

**Built with dedication and modern web technologies**

⭐ **Star this repo if you find it helpful!**

---

## 📸 Screenshots

### Customer Experience
- Landing page with hero section
- Mobile-responsive menu with categories
- QR order page with live cart
- Professional receipt view

### Staff Interfaces  
- Kitchen Display with color-coded urgency
- Waiter dashboard with order management
- Professional bill generation

### Management Tools
- Analytics dashboard with charts
- Reservation calendar
- Admin control panel
- QR code management

---

*Last Updated: January 2025*
