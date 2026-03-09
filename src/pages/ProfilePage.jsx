import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showConfirm, setShowConfirm] = useState(false);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="page" style={{ maxWidth: 540 }}>
      <h1 style={s.title}>My Profile</h1>

      <div className="card" style={s.card}>
        <div style={s.avatarSection}>
          <img src={user.avatar} alt={user.name} style={s.avatar} />
          <div>
            <h2 style={s.name}>{user.name}</h2>
            <p style={s.email}>{user.email}</p>
          </div>
        </div>
      </div>

      <div className="card" style={s.infoCard}>
        <h3 style={s.sectionTitle}>Account Details</h3>
        <div style={s.field}>
          <span style={s.fieldLabel}>Full Name</span>
          <span style={s.fieldValue}>{user.name}</span>
        </div>
        <div style={s.field}>
          <span style={s.fieldLabel}>Email</span>
          <span style={s.fieldValue}>{user.email}</span>
        </div>
        <div style={s.field}>
          <span style={s.fieldLabel}>Member Since</span>
          <span style={s.fieldValue}>{new Date().toLocaleDateString("en-US", { year: "numeric", month: "long" })}</span>
        </div>
      </div>

      <div style={s.actions}>
        <button className="btn btn-outline" onClick={() => navigate("/orders")} style={{ flex: 1 }}>
          📦 My Orders
        </button>
        <button className="btn btn-outline" onClick={() => navigate("/wishlist")} style={{ flex: 1 }}>
          ❤️ Wishlist
        </button>
      </div>

      {!showConfirm ? (
        <button className="btn btn-danger" style={{ width: "100%", padding: "12px", marginTop: 12 }} onClick={() => setShowConfirm(true)}>
          🚪 Logout
        </button>
      ) : (
        <div className="card" style={{ padding: 20, marginTop: 12, textAlign: "center" }}>
          <p style={{ marginBottom: 16, fontWeight: 600 }}>Are you sure you want to logout?</p>
          <div style={{ display: "flex", gap: 12 }}>
            <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowConfirm(false)}>Cancel</button>
            <button className="btn btn-danger" style={{ flex: 1 }} onClick={handleLogout}>Yes, Logout</button>
          </div>
        </div>
      )}
    </div>
  );
}

const s = {
  title: { fontFamily: "'Playfair Display', serif", fontSize: 32, marginBottom: 24 },
  card: { padding: 24, marginBottom: 16 },
  avatarSection: { display: "flex", alignItems: "center", gap: 20 },
  avatar: { width: 80, height: 80, borderRadius: "50%", border: "3px solid var(--accent)" },
  name: { fontSize: 22, fontWeight: 700 },
  email: { color: "var(--text2)", marginTop: 4 },
  infoCard: { padding: "20px 24px", marginBottom: 16 },
  sectionTitle: { fontSize: 15, fontWeight: 700, color: "var(--text2)", marginBottom: 16, textTransform: "uppercase", letterSpacing: 1 },
  field: { display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid var(--border)" },
  fieldLabel: { color: "var(--text2)", fontSize: 14 },
  fieldValue: { fontWeight: 600, fontSize: 14 },
  actions: { display: "flex", gap: 12, marginBottom: 0 },
};
