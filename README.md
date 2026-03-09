# 🛍 ShopEasy — React E-Commerce App

A beginner-friendly React e-commerce app using **json-server** as a fake REST API backend.

---

## 📁 Project Structure

```
shopeasy/
├── db.json                    ← Fake database (users, products, orders, wishlist)
├── package.json
├── vite.config.js
├── index.html
└── src/
    ├── main.jsx               ← Entry point
    ├── App.jsx                ← Routes
    ├── index.css              ← Global styles
    ├── api.js                 ← All fetch calls in one place
    ├── context/
    │   ├── AuthContext.jsx    ← Login/logout global state
    │   └── CartContext.jsx    ← Cart global state
    ├── hooks/
    │   └── useProducts.js     ← Custom hook for products
    ├── components/
    │   ├── Navbar.jsx         ← Top navigation
    │   ├── CartDrawer.jsx     ← Slide-in cart
    │   ├── ProductCard.jsx    ← Product grid card
    │   └── ProtectedRoute.jsx ← Redirect if not logged in
    └── pages/
        ├── HomePage.jsx       ← Shop with search/filter/sort
        ├── LoginPage.jsx      ← Login form
        ├── RegisterPage.jsx   ← Register form
        ├── ProductPage.jsx    ← Product detail + qty + wishlist
        ├── OrdersPage.jsx     ← Order history
        ├── WishlistPage.jsx   ← Saved items
        └── ProfilePage.jsx    ← User profile + logout
```

---

## 🚀 Setup & Run

### 1. Install dependencies
```bash
npm install
```

### 2. Start everything (frontend + backend together)
```bash
npm start
```

This runs both:
- **json-server** on `http://localhost:3001` (fake REST API)
- **Vite dev server** on `http://localhost:5173` (React app)

### Or run them separately:
```bash
# Terminal 1 — backend
npm run server

# Terminal 2 — frontend
npm run dev
```

---

## 🔐 Demo Login
```
Email:    demo@shopeasy.com
Password: demo1234
```

---

## ✨ Features

| Feature | Details |
|---|---|
| **Auth** | Register, Login, Logout with localStorage persistence |
| **Protected Routes** | Orders, Wishlist, Profile require login |
| **Products** | 12 products with search, category filter, and sort |
| **Product Detail** | Qty selector, add to cart, wishlist toggle |
| **Cart** | Persistent drawer, qty update, remove, checkout |
| **Orders** | Saved to db.json, full order history |
| **Wishlist** | Add/remove products, persisted to db.json |
| **Profile** | View account details, logout confirmation |

---

## 🛠 Tech Stack

- **React 18** — UI
- **React Router v6** — Routing
- **json-server** — Fake REST API
- **Vite** — Dev server & build
- **Concurrently** — Run both servers at once
