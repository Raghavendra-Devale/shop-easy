# 📖 ShopEasy — Complete Code Explanation

This document explains **every single file** in the project, line by line or block by block, so you understand exactly what is happening and why.

---

## 📁 Project Root

---

### `package.json`

```json
{
  "scripts": {
    "dev": "vite",
    "server": "json-server --watch db.json --port 3001",
    "start": "concurrently \"npm run server\" \"npm run dev\""
  }
}
```

**What it does:**
- `dev` — starts the React frontend using Vite on `localhost:5173`
- `server` — starts `json-server` which reads `db.json` and turns it into a real REST API on `localhost:3001`
- `start` — runs both commands at the same time using the `concurrently` package. So you only need one terminal.

**Dependencies explained:**
- `react` & `react-dom` — core React library to build UI
- `react-router-dom` — handles page navigation (URLs like `/login`, `/product/3`)
- `json-server` — turns a JSON file into a fake REST API (GET, POST, DELETE all work automatically)
- `vite` — fast build tool and dev server for React
- `concurrently` — lets you run two terminal commands in parallel

---

### `vite.config.js`

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
```

This is the Vite configuration file. It tells Vite to use the React plugin, which enables JSX (the HTML-like syntax inside `.jsx` files) to work properly. Without this plugin, React components wouldn't compile.

---

### `index.html`

```html
<link href="https://fonts.googleapis.com/css2?family=DM+Sans..." rel="stylesheet" />
<div id="root"></div>
<script type="module" src="/src/main.jsx"></script>
```

This is the only HTML file in the whole project. React is a **Single Page Application (SPA)** — there's only one HTML page and React swaps content inside it dynamically.

- The `<div id="root">` is the container where React mounts the entire app.
- The `<script>` loads `main.jsx` which kicks everything off.
- Google Fonts are loaded here so they're available globally.

---

### `db.json`

```json
{
  "users": [...],
  "products": [...],
  "orders": [],
  "wishlist": []
}
```

This is the **fake database**. `json-server` reads this file and automatically creates a REST API from it:

| HTTP Method | URL | What it does |
|---|---|---|
| GET | `/products` | Returns all products |
| GET | `/products/3` | Returns product with id 3 |
| POST | `/users` | Creates a new user |
| GET | `/users?email=x&password=y` | Filters users by email and password (used for login) |
| POST | `/orders` | Creates a new order |
| GET | `/orders?userId=1` | Gets all orders for user 1 |
| POST | `/wishlist` | Adds item to wishlist |
| DELETE | `/wishlist/5` | Removes wishlist item with id 5 |

You don't write any backend code — `json-server` does it all from this one file.

---

## 📁 `src/`

---

### `src/main.jsx`

```jsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

This is the **entry point** of the React app. It only does one thing: find the `<div id="root">` in `index.html` and render the `<App />` component inside it.

- `ReactDOM.createRoot` — new React 18 way to mount the app
- `React.StrictMode` — a wrapper that helps catch bugs during development (runs effects twice in dev mode to detect side effects). It has no effect in production.
- `import "./index.css"` — loads global styles for the whole app

---

### `src/index.css`

This file contains all the **global CSS variables and reusable utility classes** that every component uses.

```css
:root {
  --bg: #0f0f0f;
  --surface: #1a1a1a;
  --accent: #f5a623;
  ...
}
```

**CSS Variables (`:root`)** — these are like constants for colors. Instead of writing `#f5a623` everywhere, you write `var(--accent)`. This makes it very easy to change the theme in one place.

```css
.btn { display: inline-flex; ... }
.btn-primary { background: var(--accent); }
.btn-outline { background: transparent; border: 1px solid var(--border); }
```

**Reusable button classes** — instead of styling every button from scratch, components just add `className="btn btn-primary"` and get consistent styling everywhere.

```css
.form-group input:focus {
  border-color: var(--accent);
}
```

When a user clicks an input field, its border turns gold. This is basic UX — giving visual feedback that a field is active.

```css
.spinner {
  display: flex; align-items: center; justify-content: center;
  padding: 80px; font-size: 18px; color: var(--text2);
}
```

The `.spinner` class is reused on every loading state across the app instead of writing the same centered layout over and over.

---

### `src/App.jsx`

```jsx
export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Navbar />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
            ...
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
```

This is the **root of the app**. Three key things happen here:

**1. Context Providers wrap everything:**
`AuthProvider` and `CartProvider` wrap the whole app so that any component anywhere can access the logged-in user or the cart without passing props manually.

**2. BrowserRouter enables URL-based navigation:**
Without this, clicking links wouldn't change the URL or show different pages.

**3. Routes define which component shows at which URL:**
- `/` → `HomePage`
- `/login` → `LoginPage`
- `/product/:id` → `ProductPage` (`:id` is a dynamic segment — `/product/3` and `/product/7` both use the same component but with different `id` values)

**Protected Routes:**
```jsx
<Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
```
Orders, Wishlist, and Profile are wrapped in `<ProtectedRoute>`. If you're not logged in and try to visit `/orders`, you get redirected to `/login` automatically.

---

### `src/api.js`

This file is the **single place for all communication with the backend**. Instead of writing `fetch(...)` calls inside components (which gets messy), all API logic lives here and components just call these functions.

```js
const BASE = "http://localhost:3001";
```
The base URL is stored once. If you ever change the port or host, you only update this one line.

**Login function:**
```js
export async function loginUser(email, password) {
  const res = await fetch(`${BASE}/users?email=${email}&password=${password}`);
  const users = await res.json();
  if (users.length === 0) throw new Error("Invalid email or password");
  return users[0];
}
```
- Sends a GET request to `/users?email=...&password=...` — json-server filters the users array automatically based on query parameters
- If no users match, throw an error that the login form will catch and display
- If found, return the first matching user object

**Register function:**
```js
export async function registerUser(name, email, password) {
  const check = await fetch(`${BASE}/users?email=${email}`);
  const existing = await check.json();
  if (existing.length > 0) throw new Error("Email already registered");
  // ...POST new user
}
```
- First checks if the email already exists. If it does, throws an error instead of creating a duplicate.
- Then sends a POST request to `/users` with the new user's data

**getProducts / getProductById:**
```js
export async function getProducts() {
  const res = await fetch(`${BASE}/products`);
  return res.json();
}
```
Simple GET requests. `res.json()` converts the raw HTTP response into a JavaScript array/object.

**createOrder:**
```js
export async function createOrder(userId, items, total) {
  const res = await fetch(`${BASE}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, items, total, status: "Processing", date: new Date().toISOString() }),
  });
  return res.json();
}
```
POSTs a new order to the database. `JSON.stringify()` converts the JavaScript object into a JSON string for the HTTP request body. The date is saved using `toISOString()` so it's always in a consistent, sortable format.

**Wishlist functions:**
```js
export async function addToWishlist(userId, productId) {
  const check = await fetch(`${BASE}/wishlist?userId=${userId}&productId=${productId}`);
  const existing = await check.json();
  if (existing.length > 0) return existing[0]; // already wishlisted, don't add again
  // ...POST new wishlist entry
}
```
Prevents duplicates by checking first. This is important because json-server doesn't have built-in unique constraints.

---

## 📁 `src/context/`

Contexts solve the **"prop drilling" problem**. Without Context, you'd have to pass `user` and `cart` as props from App → Navbar → CartDrawer → every component that needs them. With Context, any component can just call `useAuth()` or `useCart()` directly.

---

### `src/context/AuthContext.jsx`

```jsx
const AuthContext = createContext(null);
```
Creates an empty context. Think of it as creating a "global variable holder" for auth state.

```jsx
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("shopeasy_user");
    return saved ? JSON.parse(saved) : null;
  });
```
The initial state uses a **lazy initializer** (a function instead of a value). This runs once on page load and checks `localStorage` — so if you logged in yesterday, you're still logged in today without needing to log in again.

```jsx
function login(userData) {
  setUser(userData);
  localStorage.setItem("shopeasy_user", JSON.stringify(userData));
}
```
`login` does two things: updates the React state (so UI re-renders immediately) AND saves to `localStorage` (so it persists after page refresh).

```jsx
function logout() {
  setUser(null);
  localStorage.removeItem("shopeasy_user");
}
```
`logout` clears both — React state and localStorage.

```jsx
export function useAuth() {
  return useContext(AuthContext);
}
```
A custom hook that makes consuming the context cleaner. Instead of writing `useContext(AuthContext)` every time, components just write `useAuth()`.

---

### `src/context/CartContext.jsx`

```jsx
const [cart, setCart] = useState([]);
```
The cart is just an array of product objects, each with an extra `qty` field added.

**addToCart:**
```jsx
function addToCart(product) {
  setCart((prev) => {
    const exists = prev.find((item) => item.id === product.id);
    if (exists) {
      return prev.map((item) =>
        item.id === product.id ? { ...item, qty: item.qty + 1 } : item
      );
    }
    return [...prev, { ...product, qty: 1 }];
  });
}
```
Uses the **functional form of setState** (`setCart(prev => ...)`) because it depends on the previous state. This prevents stale state bugs.

- If the product is already in the cart → increase its `qty` by 1
- If it's new → spread the product into a new object and add `qty: 1`

**updateQty:**
```jsx
function updateQty(id, qty) {
  if (qty < 1) return removeFromCart(id);
  setCart((prev) => prev.map((item) => (item.id === id ? { ...item, qty } : item)));
}
```
If qty drops below 1 (user clicks minus when qty is 1), it removes the item entirely instead of showing qty 0.

**Computed values:**
```jsx
const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
const cartTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
```
`reduce` is used to sum up all quantities and calculate total price. These are computed fresh every time the cart changes — no need to store them separately.

---

## 📁 `src/hooks/`

---

### `src/hooks/useProducts.js`

```jsx
export function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getProducts()
      .then((data) => setProducts(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return { products, loading, error };
}
```

This is a **custom hook** — a reusable function that contains React hook logic.

- `useEffect` with an empty dependency array `[]` runs once when the component mounts (like `componentDidMount` in class components)
- `.then()` — runs when the fetch succeeds, stores products in state
- `.catch()` — runs if fetch fails (e.g. json-server not running), stores error message
- `.finally()` — always runs after success or failure, sets loading to false

Instead of copy-pasting this fetch logic into every component that needs products, any component just calls `const { products, loading, error } = useProducts()`.

---

## 📁 `src/components/`

---

### `src/components/ProtectedRoute.jsx`

```jsx
export default function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}
```

The simplest guard in the app. It checks if a user is logged in:
- Not logged in → redirect to `/login` using React Router's `<Navigate>` component
- Logged in → render whatever was passed as `children` (the actual page)

`replace` means the `/login` redirect replaces the current history entry, so pressing Back after logging in doesn't loop you back to the login page.

---

### `src/components/Navbar.jsx`

```jsx
const { user, logout } = useAuth();
const { cartCount } = useCart();
const navigate = useNavigate();
const [cartOpen, setCartOpen] = useState(false);
const [menuOpen, setMenuOpen] = useState(false);
```

The Navbar pulls data from two contexts: `useAuth()` for the logged-in user, and `useCart()` for the cart item count shown on the cart button badge.

**Conditional rendering based on auth:**
```jsx
{user ? (
  <div style={s.userMenu}>...</div>  // show avatar + dropdown
) : (
  <div>
    <Link to="/login">Login</Link>
    <Link to="/register">Register</Link>
  </div>
)}
```
If user is logged in, show their avatar with a dropdown menu. If not, show Login/Register buttons.

**Conditional nav links:**
```jsx
{user && <Link to="/orders">Orders</Link>}
{user && <Link to="/wishlist">Wishlist</Link>}
```
Orders and Wishlist links only appear in the nav when the user is logged in. `user && <Link>` is short for: "if user is truthy, render this Link".

**Cart badge:**
```jsx
{cartCount > 0 && <span style={s.cartBadge}>{cartCount}</span>}
```
The red number badge on the cart button only renders when there's at least one item.

**Dropdown menu:**
```jsx
const [menuOpen, setMenuOpen] = useState(false);
// ...
{menuOpen && <div style={s.dropdown}>...</div>}
```
A simple boolean state controls the dropdown's visibility. Click the avatar → `menuOpen` becomes `true` → dropdown renders.

**Inline CartDrawer:**
```jsx
{cartOpen && <CartDrawer onClose={() => setCartOpen(false)} />}
```
The `CartDrawer` is mounted/unmounted based on `cartOpen`. When mounted, it receives `onClose` as a prop — a callback that sets `cartOpen` back to false. This is the standard pattern for closing modals and drawers.

---

### `src/components/CartDrawer.jsx`

```jsx
export default function CartDrawer({ onClose }) {
  const { cart, removeFromCart, updateQty, clearCart, cartTotal } = useCart();
  const { user } = useAuth();
```

The drawer accesses cart and auth directly from context — no props needed for data, only `onClose` needs to be passed as a prop since it's a UI callback.

**Overlay click to close:**
```jsx
<div style={s.overlay} onClick={onClose}>
  <div style={s.drawer} onClick={(e) => e.stopPropagation()}>
```
Clicking the dark overlay (outside the drawer) calls `onClose`. But clicking inside the drawer would also bubble up to the overlay and close it — so `e.stopPropagation()` stops the click from traveling up to the parent overlay.

**Checkout logic:**
```jsx
async function handleCheckout() {
  if (!user) {
    onClose();
    navigate("/login");
    return;
  }
  setPlacing(true);
  try {
    await createOrder(user.id, cart, cartTotal);
    clearCart();
    setSuccess(true);
    setTimeout(() => { onClose(); setSuccess(false); }, 2000);
  } catch (e) {
    alert("Order failed: " + e.message);
  } finally {
    setPlacing(false);
  }
}
```
Step by step:
1. If not logged in, close the drawer and redirect to login
2. Set `placing: true` to disable the button and show "Placing Order..."
3. Call `createOrder` which POSTs to json-server
4. On success: clear the cart, show the success screen for 2 seconds, then close
5. On failure: show an alert
6. Always: set `placing` back to false

**Three states the drawer renders:**
```jsx
{success ? (
  <SuccessScreen />
) : cart.length === 0 ? (
  <EmptyCartMessage />
) : (
  <CartItems />
)}
```
Ternary operators chained together to handle three different UI states cleanly.

---

### `src/components/ProductCard.jsx`

```jsx
const [added, setAdded] = useState(false);

function handleAdd(e) {
  e.preventDefault();  // prevent Link navigation when clicking the button
  addToCart(product);
  setAdded(true);
  setTimeout(() => setAdded(false), 1500);
}
```

The "added" flash effect: when you click "Add to Cart", `added` becomes true, the button turns green and says "✓ Added". After 1.5 seconds, `added` goes back to false and the button returns to normal. This gives instant visual feedback to the user.

`e.preventDefault()` is called because the whole card is a `<Link>` (clicking it navigates to the product page). Without this, clicking the button would both add to cart AND navigate away.

```jsx
const stars = "★".repeat(Math.round(product.rating)) + "☆".repeat(5 - Math.round(product.rating));
```
A one-liner to build a star rating string. If rating is 4.5, it rounds to 5 → "★★★★★". If rating is 3.2, it rounds to 3 → "★★★☆☆".

---

## 📁 `src/pages/`

---

### `src/pages/LoginPage.jsx`

```jsx
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [error, setError] = useState("");
const [loading, setLoading] = useState(false);
```

Four pieces of state for one form — this is the standard beginner pattern:
- `email` and `password` — controlled input values
- `error` — stores any error message to display
- `loading` — disables the button while the API call is in progress

**Controlled inputs:**
```jsx
<input value={email} onChange={(e) => setEmail(e.target.value)} />
```
React "controls" the input — the input value always reflects the React state, and every keystroke updates the state. This is called a **controlled component**.

**Form submission:**
```jsx
async function handleSubmit(e) {
  e.preventDefault();  // stops the page from refreshing (default HTML form behavior)
  setError("");        // clear any previous error
  if (!email || !password) return setError("Please fill all fields");

  setLoading(true);
  try {
    const user = await loginUser(email, password);
    login(user);    // save user to AuthContext + localStorage
    navigate("/");  // go to home page
  } catch (err) {
    setError(err.message);  // show the error thrown by api.js
  } finally {
    setLoading(false);
  }
}
```

---

### `src/pages/RegisterPage.jsx`

Very similar to LoginPage but with four fields and extra validation:

```jsx
if (password !== confirm) return setError("Passwords don't match");
if (password.length < 6) return setError("Password must be at least 6 characters");
```

Client-side validation runs before even calling the API. This gives instant feedback without a network request. The API also has its own validation (checking for duplicate emails), but you never rely on only one layer of validation.

```jsx
const [form, setForm] = useState({ name:"", email:"", password:"", confirm:"" });
const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
```
Instead of four separate state variables, all form fields are in one object. The `set` helper is a **curried function** — `set("name")` returns a function that updates the `name` key. This avoids writing four separate `onChange` handlers.

---

### `src/pages/HomePage.jsx`

```jsx
const { products, loading, error } = useProducts();
const [search, setSearch] = useState("");
const [category, setCategory] = useState("All");
const [sort, setSort] = useState("default");
```

Data comes from the custom hook. UI state (what the user typed, which filter is active) lives locally in the component.

**Dynamic categories:**
```jsx
const categories = ["All", ...new Set(products.map((p) => p.category))];
```
`products.map(p => p.category)` extracts all category strings. `new Set(...)` removes duplicates. Spreading into an array with `["All", ...]` prepends "All" as the first option. This way the category buttons are always generated from the actual data — add a new category to `db.json` and the button appears automatically.

**Filtering and sorting:**
```jsx
let filtered = products.filter((p) => {
  const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
  const matchCat = category === "All" || p.category === category;
  return matchSearch && matchCat;
});

if (sort === "price_asc") filtered = [...filtered].sort((a, b) => a.price - b.price);
```
Filtering and sorting happen on every render — they're not stored in state. This is fine for a small list and keeps the logic simple. `[...filtered]` creates a copy before sorting because `.sort()` mutates the original array.

**Error handling UI:**
```jsx
} : error ? (
  <div style={s.errorBox}>
    <p>⚠️ Could not connect to server.</p>
    <p>Make sure <code>json-server</code> is running on port 3001.</p>
  </div>
```
If `json-server` isn't running, the fetch fails and `error` is set. The UI shows a helpful message instead of a blank page.

---

### `src/pages/ProductPage.jsx`

```jsx
const { id } = useParams();
```
`useParams()` reads the dynamic `:id` part from the URL. If the URL is `/product/7`, then `id` is `"7"`.

**Two useEffect hooks:**
```jsx
// Effect 1: fetch the product
useEffect(() => {
  getProductById(id).then((data) => { setProduct(data); setLoading(false); });
}, [id]);

// Effect 2: check wishlist status for this product
useEffect(() => {
  if (user && product) {
    getWishlistByUser(user.id).then((list) => {
      setWishlisted(list.some((w) => w.productId == id));
    });
  }
}, [user, product]);
```
Effect 1 runs when `id` changes (navigating between products). Effect 2 runs after the product is loaded AND when `user` changes (logging in while on the page). Both have the right dependencies in their arrays.

**Quantity selector with bounds:**
```jsx
<button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
<button onClick={() => setQty(Math.min(product.stock, qty + 1))}>+</button>
```
`Math.max(1, ...)` prevents qty from going below 1. `Math.min(product.stock, ...)` prevents qty from exceeding available stock.

**Add multiple quantities:**
```jsx
function handleAddToCart() {
  for (let i = 0; i < qty; i++) addToCart(product);
}
```
A simple loop calls `addToCart` multiple times. Since `addToCart` in CartContext already handles incrementing qty when an item already exists, this works correctly.

---

### `src/pages/OrdersPage.jsx`

```jsx
useEffect(() => {
  getOrdersByUser(user.id)
    .then((data) => setOrders(data.reverse()))
    .finally(() => setLoading(false));
}, [user.id]);
```
`.reverse()` shows newest orders first. `user.id` is in the dependency array — if somehow user changes (unlikely but correct practice), the orders would reload.

**Date formatting:**
```jsx
{new Date(order.date).toLocaleDateString("en-US", {
  year: "numeric", month: "long", day: "numeric"
})}
```
Converts the ISO string `"2024-03-09T14:22:00.000Z"` stored in db.json into a readable format like `"March 9, 2024"`.

---

### `src/pages/WishlistPage.jsx`

```jsx
Promise.all([getWishlistByUser(user.id), getProducts()])
  .then(([wishlist, prods]) => {
    setItems(wishlist.map(w => ({...w, product: prods.find(p => p.id === w.productId)})).filter(w => w.product));
  });
```

`Promise.all` fires both API calls at the same time instead of waiting for one to finish before starting the other. This is faster.

The wishlist in `db.json` only stores `{ userId, productId }` — it doesn't store the full product data. So after fetching both, we **join** them: for each wishlist entry, find the matching product from the products array using `.find()`. This is basically how a SQL JOIN works but in JavaScript.

`.filter(w => w.product)` removes any wishlist entries where the product wasn't found (defensive coding in case a product was deleted).

---

### `src/pages/ProfilePage.jsx`

```jsx
const [showConfirm, setShowConfirm] = useState(false);
```

A simple two-step logout: first click shows "Are you sure?" confirmation. This prevents accidental logouts.

```jsx
{!showConfirm ? (
  <button onClick={() => setShowConfirm(true)}>🚪 Logout</button>
) : (
  <div>
    <p>Are you sure?</p>
    <button onClick={() => setShowConfirm(false)}>Cancel</button>
    <button onClick={() => { logout(); navigate("/home"); }}>Yes, Logout</button>
  </div>
)}
```
Toggle between showing the logout button and showing the confirmation dialog using a boolean state.

---

## 🧠 Key Concepts Summary

| Concept | Where Used | What It Does |
|---|---|---|
| `useState` | Every component | Stores local UI state that triggers re-renders when changed |
| `useEffect` | ProductPage, OrdersPage, etc. | Runs side effects (API calls) after render |
| `useContext` | Via `useAuth()`, `useCart()` | Reads global state without prop drilling |
| `createContext` | AuthContext, CartContext | Creates the global state container |
| `useParams` | ProductPage | Reads `:id` from the URL |
| `useNavigate` | LoginPage, CartDrawer | Programmatically changes the URL/page |
| Custom Hook | `useProducts` | Reusable fetch logic extracted from components |
| Protected Route | Orders, Wishlist, Profile | Redirects unauthenticated users to login |
| Context Provider | App.jsx | Wraps the app to make auth/cart available everywhere |
| `Promise.all` | WishlistPage | Makes two API calls in parallel |
| Lazy `useState` init | AuthContext | Reads localStorage once on first render |
| `e.stopPropagation()` | CartDrawer overlay | Prevents click from bubbling up to parent |
| `e.preventDefault()` | LoginPage form | Stops HTML form's default page-refresh behavior |
