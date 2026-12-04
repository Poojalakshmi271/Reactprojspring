import { useEffect, useState } from "react";
import api, { errMsg } from "../api.js";
import { useApp } from "../AuthContext.jsx";

const CATEGORIES = ["Vegetables", "Fruits", "Coconut", "Grains", "Spices", "Other"];
const NEXT = { PLACED: "ACCEPTED", ACCEPTED: "SHIPPED", SHIPPED: "DELIVERED" };
const empty = { name: "", category: "Vegetables", pricePerKg: "", stockKg: "", imageUrl: "" };

export default function FarmerDashboard() {
  const { user } = useApp();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");

  const load = () => {
    api.get("/farmer/products").then((r) => setProducts(r.data)).catch((e) => setError(errMsg(e)));
    api.get("/farmer/orders").then((r) => setOrders(r.data)).catch((e) => setError(errMsg(e)));
  };
  useEffect(load, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setError("");
    const body = { ...form, pricePerKg: Number(form.pricePerKg), stockKg: Number(form.stockKg) };
    try {
      if (editId) await api.put(`/farmer/products/${editId}`, body);
      else await api.post("/farmer/products", body);
      setForm(empty);
      setEditId(null);
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const edit = (p) => {
    setEditId(p.id);
    setForm({ name: p.name, category: p.category, pricePerKg: p.pricePerKg, stockKg: p.stockKg, imageUrl: p.imageUrl || "" });
    window.scrollTo(0, 0);
  };

  const remove = async (id) => {
    try { await api.delete(`/farmer/products/${id}`); load(); }
    catch (err) { setError(errMsg(err)); }
  };

  const setStatus = async (id, status) => {
    try { await api.put(`/farmer/orders/${id}/status`, null, { params: { status } }); load(); }
    catch (err) { setError(errMsg(err)); }
  };

  // only count my own items
  const mine = (o) => o.items.filter((i) => i.product.farmer?.id === user.id);
  const earnings = orders
    .filter((o) => o.status === "DELIVERED")
    .reduce((s, o) => s + mine(o).reduce((t, i) => t + i.price * i.quantity, 0), 0);
  const pending = orders.filter((o) => o.status === "PLACED").length;

  return (
    <>
      <div className="stats">
        <div className="card stat"><h3>{products.length}</h3><p className="muted">Listings</p></div>
        <div className="card stat"><h3>{pending}</h3><p className="muted">New orders</p></div>
        <div className="card stat"><h3>₹{earnings.toFixed(2)}</h3><p className="muted">Earnings (delivered)</p></div>
      </div>

      {error && <p className="error">{error}</p>}

      <form className="card form" onSubmit={save}>
        <h2>{editId ? "Edit product" : "Add product"}</h2>
        <input placeholder="Product name" required value={form.name} onChange={set("name")} />
        <select value={form.category} onChange={set("category")}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input placeholder="Price per kg (₹)" type="number" step="0.01" min="0.01" required value={form.pricePerKg} onChange={set("pricePerKg")} />
        <input placeholder="Stock (kg)" type="number" step="0.5" min="0" required value={form.stockKg} onChange={set("stockKg")} />
        <input placeholder="Image URL (optional)" value={form.imageUrl} onChange={set("imageUrl")} />
        <div className="row">
          <button className="btn">{editId ? "Update" : "Add"}</button>
          {editId && <button type="button" className="btn small" onClick={() => { setEditId(null); setForm(empty); }}>Cancel</button>}
        </div>
      </form>

      <h2>My Products</h2>
      <div className="card">
        <table>
          <thead><tr><th>Name</th><th>Category</th><th>Price/kg</th><th>Stock</th><th></th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td><td>{p.category}</td><td>₹{p.pricePerKg}</td><td>{p.stockKg} kg</td>
                <td>
                  <button className="btn small" onClick={() => edit(p)}>Edit</button>{" "}
                  <button className="btn small danger" onClick={() => remove(p.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 && <p className="muted">No products yet.</p>}
      </div>

      <h2>Incoming Orders</h2>
      {orders.length === 0 && <p className="muted">No orders yet.</p>}
      {orders.map((o) => (
        <div className="card" key={o.id}>
          <div className="row">
            <strong>Order #{o.id} — {o.buyer?.name} ({o.buyer?.phone || "no phone"})</strong>
            <span className={`badge ${o.status}`}>{o.status}</span>
          </div>
          <ul>
            {mine(o).map((i) => <li key={i.id}>{i.product.name} — {i.quantity} kg × ₹{i.price}</li>)}
          </ul>
          <div className="row">
            {NEXT[o.status] && (
              <button className="btn small" onClick={() => setStatus(o.id, NEXT[o.status])}>
                Mark as {NEXT[o.status]}
              </button>
            )}
            {(o.status === "PLACED" || o.status === "ACCEPTED") && (
              <button className="btn small danger" onClick={() => setStatus(o.id, "CANCELLED")}>Cancel</button>
            )}
          </div>
        </div>
      ))}
    </>
  );
}
