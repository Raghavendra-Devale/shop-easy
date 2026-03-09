import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { getOrdersByUser } from "../api";

export default function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOrdersByUser(user.id)
      .then((data) => setOrders(data.reverse()))
      .finally(() => setLoading(false));
  }, [user.id]);

  if (loading) return <div className="spinner">Loading orders...</div>;

  return (
    <div className="page" style={{ maxWidth: 780 }}>
      <h1 style={s.title}>My Orders</h1>
      <p style={s.sub}>{orders.length} order{orders.length !== 1 ? "s" : ""}</p>

      {orders.length === 0 ? (
        <div style={s.empty}>
          <div style={{ fontSize: 48 }}>📦</div>
          <p style={{ color: "var(--text2)", marginTop: 12 }}>No orders yet. Start shopping!</p>
        </div>
      ) : (
        <div style={s.list}>
          {orders.map((order) => (
            <div key={order.id} className="card" style={s.orderCard}>
              <div style={s.orderHeader}>
                <div>
                  <p style={s.orderId}>Order #{order.id}</p>
                  <p style={s.orderDate}>{new Date(order.date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span className="badge badge-success">{order.status}</span>
                  <p style={s.orderTotal}>${order.total.toFixed(2)}</p>
                </div>
              </div>

              <div style={s.items}>
                {order.items.map((item) => (
                  <div key={item.id} style={s.item}>
                    <img src={item.image} alt={item.name} style={s.itemImg} />
                    <div>
                      <p style={s.itemName}>{item.name}</p>
                      <p style={s.itemMeta}>${item.price.toFixed(2)} × {item.qty}</p>
                    </div>
                    <span style={{ marginLeft: "auto", fontWeight: 700 }}>
                      ${(item.price * item.qty).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const s = {
  title: { fontFamily: "'Playfair Display', serif", fontSize: 32, marginBottom: 6 },
  sub: { color: "var(--text2)", marginBottom: 28 },
  empty: { textAlign: "center", padding: 80 },
  list: { display: "flex", flexDirection: "column", gap: 20 },
  orderCard: { padding: 0 },
  orderHeader: {
    display: "flex", justifyContent: "space-between",
    padding: "16px 20px", borderBottom: "1px solid var(--border)",
  },
  orderId: { fontWeight: 700, fontSize: 16 },
  orderDate: { color: "var(--text2)", fontSize: 13, marginTop: 3 },
  orderTotal: { fontWeight: 800, fontSize: 18, color: "var(--accent)", marginTop: 6 },
  items: { padding: "12px 20px", display: "flex", flexDirection: "column", gap: 12 },
  item: { display: "flex", alignItems: "center", gap: 12 },
  itemImg: { width: 50, height: 50, borderRadius: 8, objectFit: "cover" },
  itemName: { fontWeight: 600, fontSize: 14 },
  itemMeta: { color: "var(--text2)", fontSize: 13, marginTop: 2 },
};
