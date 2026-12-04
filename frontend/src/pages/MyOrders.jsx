import { useEffect, useState } from "react";
import api, { errMsg } from "../api.js";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/buyer/orders").then((r) => setOrders(r.data)).catch((e) => setError(errMsg(e)));
  }, []);

  return (
    <>
      <h2>My Orders</h2>
      {error && <p className="error">{error}</p>}
      {orders.length === 0 && <p className="muted">No orders yet.</p>}
      {orders.map((o) => (
        <div className="card" key={o.id}>
          <div className="row">
            <strong>Order #{o.id}</strong>
            <span className={`badge ${o.status}`}>{o.status}</span>
          </div>
          <p className="muted">{new Date(o.createdAt).toLocaleString()}</p>
          <ul>
            {o.items.map((i) => (
              <li key={i.id}>{i.product.name} — {i.quantity} kg × ₹{i.price} (Farmer: {i.product.farmer?.name})</li>
            ))}
          </ul>
          <strong>Total: ₹{o.total}</strong>
        </div>
      ))}
    </>
  );
}
