import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import CartDrawer from "./CartDrawer";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <>
      <nav style={s.nav}>
        <Link to="/" style={s.logo}>
          🛍 ShopEasy
        </Link>

        <div style={s.links}>
          <Link to="/" style={s.link}>Shop</Link>
          {user && <Link to="/orders" style={s.link}>Orders</Link>}
          {user && <Link to="/wishlist" style={s.link}>Wishlist</Link>}
        </div>

        <div style={s.right}>
          {user ? (
            <div style={s.userMenu}>
              <button style={s.avatarBtn} onClick={() => setMenuOpen(!menuOpen)}>
                <img src={user.avatar} alt={user.name} style={s.avatar} />
                <span style={{ fontSize: 14, fontWeight: 600 }}>{user.name.split(" ")[0]}</span>
                <span style={{ fontSize: 12, color: "var(--text2)" }}>▾</span>
              </button>
              {menuOpen && (
                <div style={s.dropdown}>
                  <Link to="/profile" style={s.dropItem} onClick={() => setMenuOpen(false)}>👤 Profile</Link>
                  <Link to="/orders" style={s.dropItem} onClick={() => setMenuOpen(false)}>📦 My Orders</Link>
                  <Link to="/wishlist" style={s.dropItem} onClick={() => setMenuOpen(false)}>❤️ Wishlist</Link>
                  <div style={s.dropDivider} />
                  <button style={{ ...s.dropItem, width: "100%", textAlign: "left", background: "none", border: "none", color: "var(--danger)" }} onClick={handleLogout}>
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: "flex", gap: 10 }}>
              <Link to="/login" className="btn btn-outline" style={{ padding: "8px 16px" }}>Login</Link>
              <Link to="/register" className="btn btn-primary" style={{ padding: "8px 16px" }}>Register</Link>
            </div>
          )}

          <button style={s.cartBtn} onClick={() => setCartOpen(true)}>
            🛒
            {cartCount > 0 && <span style={s.cartBadge}>{cartCount}</span>}
          </button>
        </div>
      </nav>

      {cartOpen && <CartDrawer onClose={() => setCartOpen(false)} />}
    </>
  );
}

const s = {
  nav: {
    position: "sticky", top: 0, zIndex: 100,
    display: "flex", alignItems: "center", gap: 24,
    padding: "0 32px", height: 64,
    background: "rgba(15,15,15,0.92)",
    backdropFilter: "blur(12px)",
    borderBottom: "1px solid var(--border)",
  },
  logo: {
    fontFamily: "'Playfair Display', serif",
    fontSize: 22, fontWeight: 700,
    color: "var(--accent)", whiteSpace: "nowrap",
  },
  links: { display: "flex", gap: 4, flex: 1 },
  link: {
    padding: "6px 14px", borderRadius: 8,
    fontSize: 14, fontWeight: 500, color: "var(--text2)",
    transition: "color 0.2s",
  },
  right: { display: "flex", alignItems: "center", gap: 12 },
  userMenu: { position: "relative" },
  avatarBtn: {
    display: "flex", alignItems: "center", gap: 8,
    background: "var(--surface2)", border: "1px solid var(--border)",
    borderRadius: 40, padding: "5px 14px 5px 5px",
    color: "var(--text)", cursor: "pointer",
  },
  avatar: { width: 30, height: 30, borderRadius: "50%", background: "var(--border)" },
  dropdown: {
    position: "absolute", top: "calc(100% + 8px)", right: 0,
    background: "var(--surface)", border: "1px solid var(--border)",
    borderRadius: 12, minWidth: 180, overflow: "hidden",
    boxShadow: "0 8px 32px rgba(0,0,0,0.5)", zIndex: 200,
  },
  dropItem: {
    display: "block", padding: "11px 16px",
    fontSize: 14, fontWeight: 500, color: "var(--text)",
    transition: "background 0.15s", cursor: "pointer",
  },
  dropDivider: { height: 1, background: "var(--border)" },
  cartBtn: {
    position: "relative",
    background: "var(--surface2)", border: "1px solid var(--border)",
    borderRadius: 10, padding: "8px 12px",
    fontSize: 18, color: "var(--text)",
  },
  cartBadge: {
    position: "absolute", top: -6, right: -6,
    background: "var(--accent)", color: "#0f0f0f",
    borderRadius: "50%", width: 20, height: 20,
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 11, fontWeight: 800,
  },
};
