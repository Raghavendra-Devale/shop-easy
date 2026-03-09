import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  function handleAdd(e) {
    e.preventDefault();
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  const stars = "★".repeat(Math.round(product.rating)) + "☆".repeat(5 - Math.round(product.rating));

  return (
    <Link to={`/product/${product.id}`} className="card" style={s.card}>
      <div style={s.imgWrap}>
        <img src={product.image} alt={product.name} style={s.img} />
        <span className="badge badge-accent" style={s.catBadge}>{product.category}</span>
      </div>
      <div style={s.body}>
        <h3 style={s.name}>{product.name}</h3>
        <div style={s.meta}>
          <span className="stars">{stars}</span>
          <span style={{ color: "var(--text2)", fontSize: 12 }}>({product.reviews})</span>
        </div>
        <div style={s.footer}>
          <span style={s.price}>${product.price.toFixed(2)}</span>
          <button
            className="btn btn-primary"
            style={{ padding: "7px 14px", fontSize: 13, background: added ? "var(--success)" : undefined }}
            onClick={handleAdd}
          >
            {added ? "✓ Added" : "+ Cart"}
          </button>
        </div>
      </div>
    </Link>
  );
}

const s = {
  card: { display: "block", textDecoration: "none" },
  imgWrap: { position: "relative" },
  img: { width: "100%", height: 200, objectFit: "cover", display: "block" },
  catBadge: { position: "absolute", top: 10, left: 10 },
  body: { padding: "14px 16px" },
  name: { fontWeight: 600, fontSize: 15, marginBottom: 6, lineHeight: 1.4 },
  meta: { display: "flex", alignItems: "center", gap: 6, marginBottom: 10 },
  footer: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  price: { fontWeight: 800, fontSize: 19, color: "var(--accent)" },
};
