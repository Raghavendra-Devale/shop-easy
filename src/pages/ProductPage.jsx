import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProductById, addToWishlist, getWishlistByUser } from "../api";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

export default function ProductPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    getProductById(id)
      .then((data) => {
        setProduct(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (user && product) {
      getWishlistByUser(user.id).then((list) => {
        setWishlisted(list.some((w) => w.productId == id));
      });
    }
  }, [user, product]);

  function handleAddToCart() {
    for (let i = 0; i < qty; i++) addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  async function handleWishlist() {
    if (!user) return navigate("/login");
    await addToWishlist(user.id, product.id);
    setWishlisted(true);
  }

  if (loading) return <div className="spinner">Loading product...</div>;
  if (!product) return <div className="spinner">Product not found</div>;

  const stars = "★".repeat(Math.round(product.rating)) + "☆".repeat(5 - Math.round(product.rating));

  return (
    <div className="page">
      <button className="btn btn-outline" style={{ marginBottom: 24 }} onClick={() => navigate(-1)}>
        ← Back
      </button>

      <div style={s.grid}>
        <div style={s.imgSide}>
          <img src={product.image} alt={product.name} style={s.img} />
        </div>

        <div style={s.info}>
          <span className="badge badge-accent">{product.category}</span>
          <h1 style={s.name}>{product.name}</h1>

          <div style={s.ratingRow}>
            <span className="stars">{stars}</span>
            <span style={{ color: "var(--text2)", fontSize: 14 }}>{product.rating} ({product.reviews} reviews)</span>
          </div>

          <p style={s.price}>${product.price.toFixed(2)}</p>
          <p style={s.desc}>{product.description}</p>

          <div style={s.stock}>
            <span className={`badge ${product.stock > 10 ? "badge-success" : "badge-danger"}`}>
              {product.stock > 10 ? `✓ In Stock (${product.stock})` : `Only ${product.stock} left!`}
            </span>
          </div>

          {/* Qty selector */}
          <div style={s.qtyRow}>
            <span style={{ color: "var(--text2)", fontSize: 14 }}>Quantity:</span>
            <button style={s.qtyBtn} onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
            <span style={s.qtyNum}>{qty}</span>
            <button style={s.qtyBtn} onClick={() => setQty(Math.min(product.stock, qty + 1))}>+</button>
          </div>

          <div style={s.actions}>
            <button
              className="btn btn-primary"
              style={{ flex: 1, padding: "13px", fontSize: 15, background: added ? "var(--success)" : undefined }}
              onClick={handleAddToCart}
            >
              {added ? "✓ Added to Cart!" : "Add to Cart"}
            </button>
            <button
              className="btn btn-outline"
              style={{ padding: "13px 18px", fontSize: 20, borderColor: wishlisted ? "var(--danger)" : undefined, color: wishlisted ? "var(--danger)" : undefined }}
              onClick={handleWishlist}
              title="Add to Wishlist"
            >
              {wishlisted ? "❤️" : "🤍"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const s = {
  grid: {
    display: "grid", gridTemplateColumns: "1fr 1fr",
    gap: 48, alignItems: "start",
  },
  imgSide: { borderRadius: 16, overflow: "hidden", border: "1px solid var(--border)" },
  img: { width: "100%", height: 420, objectFit: "cover", display: "block" },
  info: { display: "flex", flexDirection: "column", gap: 16 },
  name: { fontFamily: "'Playfair Display', serif", fontSize: 32, lineHeight: 1.3 },
  ratingRow: { display: "flex", alignItems: "center", gap: 10 },
  price: { fontSize: 36, fontWeight: 800, color: "var(--accent)" },
  desc: { color: "var(--text2)", lineHeight: 1.7, fontSize: 15 },
  stock: {},
  qtyRow: { display: "flex", alignItems: "center", gap: 12 },
  qtyBtn: {
    background: "var(--surface2)", border: "1px solid var(--border)",
    borderRadius: 8, width: 36, height: 36, color: "var(--text)",
    fontWeight: 700, fontSize: 18,
  },
  qtyNum: { fontWeight: 700, fontSize: 18, minWidth: 24, textAlign: "center" },
  actions: { display: "flex", gap: 12, marginTop: 4 },
};
