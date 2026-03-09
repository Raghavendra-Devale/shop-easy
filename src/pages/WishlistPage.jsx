import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { getWishlistByUser, removeFromWishlist, getProducts } from "../api";
import { useCart } from "../context/CartContext";

export default function WishlistPage() {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [wishlistItems, setWishlistItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getWishlistByUser(user.id), getProducts()])
      .then(([wishlist, prods]) => {
        setWishlistItems(wishlist);
        setProducts(prods);
      })
      .finally(() => setLoading(false));
  }, [user.id]);

  async function handleRemove(wishId) {
    await removeFromWishlist(wishId);
    setWishlistItems((prev) => prev.filter((w) => w.id !== wishId));
  }

  const enriched = wishlistItems.map((w) => ({
    ...w,
    product: products.find((p) => p.id === w.productId),
  })).filter((w) => w.product);

  if (loading) return <div className="spinner">Loading wishlist...</div>;

  return (
    <div className="page" style={{ maxWidth: 780 }}>
      <h1 style={s.title}>My Wishlist</h1>
      <p style={s.sub}>{enriched.length} item{enriched.length !== 1 ? "s" : ""}</p>

      {enriched.length === 0 ? (
        <div style={s.empty}>
          <div style={{ fontSize: 48 }}>🤍</div>
          <p style={{ color: "var(--text2)", marginTop: 12 }}>Your wishlist is empty.</p>
        </div>
      ) : (
        <div style={s.grid}>
          {enriched.map(({ id, product }) => (
            <div key={id} className="card" style={s.card}>
              <img src={product.image} alt={product.name} style={s.img} />
              <div style={s.body}>
                <p style={s.name}>{product.name}</p>
                <p style={s.price}>${product.price.toFixed(2)}</p>
                <div style={s.actions}>
                  <button
                    className="btn btn-primary"
                    style={{ flex: 1, padding: "8px" }}
                    onClick={() => addToCart(product)}
                  >
                    Add to Cart
                  </button>
                  <button
                    className="btn btn-outline"
                    style={{ padding: "8px 12px", color: "var(--danger)", borderColor: "var(--danger)" }}
                    onClick={() => handleRemove(id)}
                  >
                    🗑
                  </button>
                </div>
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
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 20 },
  card: { cursor: "default" },
  img: { width: "100%", height: 180, objectFit: "cover", display: "block" },
  body: { padding: "14px 16px" },
  name: { fontWeight: 600, fontSize: 15, marginBottom: 6 },
  price: { color: "var(--accent)", fontWeight: 700, fontSize: 18, marginBottom: 12 },
  actions: { display: "flex", gap: 8 },
};
