import { useEffect, useState } from "react";
import api, { errMsg } from "../api.js";
import { useApp } from "../AuthContext.jsx";

const CATEGORIES = ["", "Vegetables", "Fruits", "Coconut", "Grains", "Spices", "Other"];

export default function Home() {
  const { user, addToCart } = useApp();
  const [data, setData] = useState({ content: [], totalPages: 0 });
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(0);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/products", { params: { search, category, page, size: 8 } })
      .then((r) => setData(r.data))
      .catch((e) => setError(errMsg(e)));
  }, [search, category, page]);

  const add = (p) => {
    addToCart(p, 1);
    setMsg(`${p.name} added to cart`);
    setTimeout(() => setMsg(""), 1500);
  };

  return (
    <>
      <div className="filters">
        <input placeholder="Search produce..." value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
        <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(0); }}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c || "All categories"}</option>)}
        </select>
      </div>
      {msg && <p className="success">{msg}</p>}
      {error && <p className="error">{error}</p>}

      <div className="grid">
        {data.content.map((p) => (
          <div className="card product" key={p.id}>
            {p.imageUrl
              ? <img src={p.imageUrl} alt={p.name} />
              : <div className="placeholder">🥬</div>}
            <h3>{p.name}</h3>
            <span className="tag">{p.category}</span>
            <p className="price">₹{p.pricePerKg} / kg</p>
            <p className="muted">{p.stockKg} kg available</p>
            <p className="muted">👨‍🌾 {p.farmer?.name}{p.farmer?.village ? `, ${p.farmer.village}` : ""}</p>
            {user?.role === "BUYER" && <button className="btn" onClick={() => add(p)}>Add to cart</button>}
          </div>
        ))}
      </div>
      {data.content.length === 0 && <p className="muted">No produce found.</p>}

      {data.totalPages > 1 && (
        <div className="pager">
          <button className="btn small" disabled={page === 0} onClick={() => setPage(page - 1)}>Prev</button>
          <span>Page {page + 1} of {data.totalPages}</span>
          <button className="btn small" disabled={page + 1 >= data.totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </>
  );
}
