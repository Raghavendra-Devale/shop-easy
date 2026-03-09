import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { loginUser } from "../api";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!email || !password) return setError("Please fill all fields");

    setLoading(true);
    try {
      const user = await loginUser(email, password);
      login(user);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={s.header}>
          <h1 style={s.logo}>🛍 ShopEasy</h1>
          <p style={s.sub}>Welcome back! Sign in to continue.</p>
        </div>

        {error && <div className="error-msg">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%", padding: "13px", fontSize: 15, marginTop: 4 }}
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In →"}
          </button>
        </form>

        <p style={s.hint}>
          Demo: <strong>demo@shopeasy.com</strong> / <strong>demo1234</strong>
        </p>

        <p style={s.footer}>
          Don't have an account?{" "}
          <Link to="/register" style={{ color: "var(--accent)", fontWeight: 600 }}>Register</Link>
        </p>
      </div>
    </div>
  );
}

const s = {
  page: {
    minHeight: "calc(100vh - 64px)",
    display: "flex", alignItems: "center", justifyContent: "center",
    padding: 24,
  },
  card: {
    background: "var(--surface)", border: "1px solid var(--border)",
    borderRadius: 16, padding: "36px 32px", width: "100%", maxWidth: 420,
  },
  header: { textAlign: "center", marginBottom: 28 },
  logo: { fontFamily: "'Playfair Display', serif", color: "var(--accent)", fontSize: 28 },
  sub: { color: "var(--text2)", fontSize: 14, marginTop: 8 },
  hint: {
    background: "var(--surface2)", border: "1px solid var(--border)",
    borderRadius: 8, padding: "10px 14px", fontSize: 13,
    color: "var(--text2)", marginTop: 16, textAlign: "center",
  },
  footer: { textAlign: "center", marginTop: 20, fontSize: 14, color: "var(--text2)" },
};
