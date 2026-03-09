const BASE = "http://localhost:3001";

// AUTH
export async function loginUser(email, password) {
  const res = await fetch(`${BASE}/users?email=${email}&password=${password}`);
  const users = await res.json();
  if (users.length === 0) throw new Error("Invalid email or password");
  return users[0];
}

export async function registerUser(name, email, password) {
  // check if email already exists
  const check = await fetch(`${BASE}/users?email=${email}`);
  const existing = await check.json();
  if (existing.length > 0) throw new Error("Email already registered");

  const res = await fetch(`${BASE}/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name,
      email,
      password,
      avatar: `https://api.dicebear.com/7.x/thumbs/svg?seed=${name}`,
    }),
  });
  return res.json();
}

// PRODUCTS
export async function getProducts() {
  const res = await fetch(`${BASE}/products`);
  return res.json();
}

export async function getProductById(id) {
  const res = await fetch(`${BASE}/products/${id}`);
  return res.json();
}

// ORDERS
export async function createOrder(userId, items, total) {
  const res = await fetch(`${BASE}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId,
      items,
      total,
      status: "Processing",
      date: new Date().toISOString(),
    }),
  });
  return res.json();
}

export async function getOrdersByUser(userId) {
  const res = await fetch(`${BASE}/orders?userId=${userId}`);
  return res.json();
}

// WISHLIST
export async function getWishlistByUser(userId) {
  const res = await fetch(`${BASE}/wishlist?userId=${userId}`);
  return res.json();
}

export async function addToWishlist(userId, productId) {
  // check if already wishlisted
  const check = await fetch(`${BASE}/wishlist?userId=${userId}&productId=${productId}`);
  const existing = await check.json();
  if (existing.length > 0) return existing[0];

  const res = await fetch(`${BASE}/wishlist`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, productId }),
  });
  return res.json();
}

export async function removeFromWishlist(id) {
  await fetch(`${BASE}/wishlist/${id}`, { method: "DELETE" });
}
