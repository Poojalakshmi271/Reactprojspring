import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { errMsg } from "../api.js";
import { useApp } from "../AuthContext.jsx";

export default function Cart() {
  const { cart, setQty, removeFromCart, clearCart } = useApp();
  const [error, setError] = useState("");
  const nav = useNavigate();
  const total = cart.reduce((s, i) => s + i.product.pricePerKg * i.quantity, 0);

  const checkout = async () => {
    try {
      await api.post("/buyer/orders", {
        items: cart.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
      });
      clearCart();
      nav("/orders");
    } catch (e) {
      setError(errMsg(e));
    }
  };

  if (cart.length === 0) return <p className="muted">Your cart is empty.</p>;

  return (
    <div className="card">
      <h2>Your Cart</h2>
      {error && <p className="error">{error}</p>}
      <table>
        <thead><tr><th>Product</th><th>Price/kg</th><th>Qty (kg)</th><th>Subtotal</th><th></th></tr></thead>
        <tbody>
          {cart.map((i) => (
            <tr key={i.product.id}>
              <td>{i.product.name}</td>
              <td>₹{i.product.pricePerKg}</td>
              <td>
                <input type="number" min="0.5" step="0.5" value={i.quantity} style={{ width: 80 }}
                  onChange={(e) => setQty(i.product.id, Number(e.target.value))} />
              </td>
              <td>₹{(i.product.pricePerKg * i.quantity).toFixed(2)}</td>
              <td><button className="btn small danger" onClick={() => removeFromCart(i.product.id)}>Remove</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>Total: ₹{total.toFixed(2)}</h3>
      <button className="btn" onClick={checkout}>Place Order</button>
    </div>
  );
}
