import { useState } from "react";
import { useProducts } from "../hooks/useProducts";
import ProductCard from "../components/ProductCard";

const SORT_OPTIONS = [
  { label: "Default", value: "default" },
  { label: "Price: Low → High", value: "price_asc" },
  { label: "Price: High → Low", value: "price_desc" },
  { label: "Top Rated", value: "rating" },
];

export default function HomePage() {
  const { products, loading, error } = useProducts();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("default");

  const categories = ["All", ...new Set(products.map((p) => p.category))];

  let filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === "All" || p.category === category;
    return matchSearch && matchCat;
  });

  if (sort === "price_asc") filtered = [...filtered].sort((a, b) => a.price - b.price);
  else if (sort === "price_desc") filtered = [...filtered].sort((a, b) => b.price - a.price);
  else if (sort === "rating") filtered = [...filtered].sort((a, b) => b.rating - a.rating);

  return (
    <div className="page">
      {/* Hero */}
      <div style={s.hero}>
        <h1 style={s.heroTitle}>Discover Amazing Products</h1>
        <p style={s.heroSub}>Shop the latest trends at unbeatable prices</p>
      </div>

      {/* Filters Bar */}
      <div style={s.filtersBar}>
        <input
          style={s.search}
          type="text"
          placeholder="🔍  Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div style={s.cats}>
          {categories.map((cat) => (
            <button
              key={cat}
              style={{
                ...s.catBtn,
                background: category === cat ? "var(--accent)" : "var(--surface2)",
                color: category === cat ? "#0f0f0f" : "var(--text2)",
                borderColor: category === cat ? "var(--accent)" : "var(--border)",
              }}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
        <select style={s.sortSelect} value={sort} onChange={(e) => setSort(e.target.value)}>
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {/* Results info */}
      <p style={s.resultCount}>
        {loading ? "Loading..." : `${filtered.length} product${filtered.length !== 1 ? "s" : ""} found`}
      </p>

      {/* Grid */}
      {loading ? (
        <div className="spinner">Loading products...</div>
      ) : error ? (
        <div style={s.errorBox}>
          <p>⚠️ Could not connect to server.</p>
          <p style={{ fontSize: 13, color: "var(--text2)", marginTop: 8 }}>Make sure <code>json-server</code> is running on port 3001.</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="spinner">No products found 😕</div>
      ) : (
        <div style={s.grid}>
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

const s = {
  hero: {
    textAlign: "center", padding: "48px 0 32px",
    borderBottom: "1px solid var(--border)", marginBottom: 32,
  },
  heroTitle: {
    fontFamily: "'Playfair Display', serif",
    fontSize: 42, fontWeight: 700,
    background: "linear-gradient(135deg, var(--accent), var(--accent2))",
    WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
    marginBottom: 12,
  },
  heroSub: { color: "var(--text2)", fontSize: 16 },
  filtersBar: {
    display: "flex", flexWrap: "wrap", gap: 12,
    alignItems: "center", marginBottom: 16,
  },
  search: {
    flex: "1 1 220px",
    padding: "10px 16px",
    background: "var(--surface2)", border: "1px solid var(--border)",
    borderRadius: 10, color: "var(--text)", fontSize: 14, outline: "none",
  },
  cats: { display: "flex", gap: 8, flexWrap: "wrap" },
  catBtn: {
    padding: "7px 16px", border: "1px solid", borderRadius: 20,
    fontSize: 13, fontWeight: 500, cursor: "pointer", transition: "all 0.2s",
  },
  sortSelect: {
    padding: "9px 14px", background: "var(--surface2)",
    border: "1px solid var(--border)", borderRadius: 10,
    color: "var(--text)", fontSize: 14, outline: "none",
  },
  resultCount: { fontSize: 13, color: "var(--text2)", marginBottom: 20 },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
    gap: 24,
  },
  errorBox: {
    textAlign: "center", padding: 60,
    background: "var(--surface)", border: "1px solid var(--border)",
    borderRadius: 14, color: "var(--danger)",
  },
};
