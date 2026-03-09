import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { createOrder } from "../api";
import { useState } from "react";

export default function CartDrawer({ onClose }) {
  const { cart, removeFromCart, updateQty, clearCart, cartTotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);
  const [success, setSuccess] = useState(false);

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

  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.drawer} onClick={(e) => e.stopPropagation()}>
        <div style={s.header}>
          <h2 style={s.title}>Your Cart</h2>
          <button style={s.closeBtn} onClick={onClose}>✕</button>
        </div>

        {success ? (
          <div style={s.successBox}>
            <div style={{ fontSize: 40 }}>🎉</div>
            <p style={{ fontWeight: 700, fontSize: 18 }}>Order placed!</p>
            <p style={{ color: "var(--text2)", fontSize: 14 }}>Check your Orders page</p>
          </div>
        ) : cart.length === 0 ? (
          <div style={s.empty}>
            <div style={{ fontSize: 48 }}>🛒</div>
            <p style={{ color: "var(--text2)", marginTop: 12 }}>Your cart is empty</p>
          </div>
        ) : (
          <>
            <div style={s.items}>
              {cart.map((item) => (
                <div key={item.id} style={s.item}>
                  <img src={item.image} alt={item.name} style={s.itemImg} />
                  <div style={{ flex: 1 }}>
                    <p style={s.itemName}>{item.name}</p>
                    <p style={s.itemPrice}>${item.price.toFixed(2)}</p>
                  </div>
                  <div style={s.qtyRow}>
                    <button style={s.qtyBtn} onClick={() => updateQty(item.id, item.qty - 1)}>−</button>
                    <span style={s.qty}>{item.qty}</span>
                    <button style={s.qtyBtn} onClick={() => updateQty(item.id, item.qty + 1)}>+</button>
                  </div>
                  <button style={s.removeBtn} onClick={() => removeFromCart(item.id)}>🗑</button>
                </div>
              ))}
            </div>

            <div style={s.footer}>
              <div style={s.totalRow}>
                <span style={{ color: "var(--text2)" }}>Subtotal</span>
                <span style={{ fontWeight: 700, fontSize: 18 }}>${cartTotal.toFixed(2)}</span>
              </div>
              <button
                className="btn btn-primary"
                style={{ width: "100%", padding: "13px", fontSize: 15, marginTop: 12 }}
                onClick={handleCheckout}
                disabled={placing}
              >
                {placing ? "Placing Order..." : "Checkout →"}
              </button>
              {!user && (
                <p style={{ fontSize: 12, color: "var(--text2)", textAlign: "center", marginTop: 8 }}>
                  You'll be asked to login
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const s = {
  overlay: {
    position: "fixed", inset: 0, zIndex: 200,
    background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)",
    display: "flex", justifyContent: "flex-end",
  },
  drawer: {
    background: "var(--surface)", borderLeft: "1px solid var(--border)",
    width: 400, height: "100%", display: "flex", flexDirection: "column",
  },
  header: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "20px 24px", borderBottom: "1px solid var(--border)",
  },
  title: { fontFamily: "'Playfair Display', serif", fontSize: 22 },
  closeBtn: { background: "none", border: "none", color: "var(--text2)", fontSize: 18, cursor: "pointer" },
  items: { flex: 1, overflowY: "auto", padding: "16px 24px", display: "flex", flexDirection: "column", gap: 16 },
  item: { display: "flex", gap: 12, alignItems: "center" },
  itemImg: { width: 60, height: 60, borderRadius: 10, objectFit: "cover" },
  itemName: { fontWeight: 600, fontSize: 14, marginBottom: 4 },
  itemPrice: { color: "var(--accent)", fontWeight: 700, fontSize: 13 },
  qtyRow: { display: "flex", alignItems: "center", gap: 8 },
  qtyBtn: {
    background: "var(--surface2)", border: "1px solid var(--border)",
    borderRadius: 6, width: 28, height: 28, color: "var(--text)",
    display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700,
  },
  qty: { fontWeight: 700, minWidth: 20, textAlign: "center" },
  removeBtn: { background: "none", border: "none", fontSize: 16, cursor: "pointer", color: "var(--danger)", padding: 4 },
  footer: { padding: "16px 24px 24px", borderTop: "1px solid var(--border)" },
  totalRow: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  empty: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" },
  successBox: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 },
};
