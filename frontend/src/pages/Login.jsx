import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api, { errMsg } from "../api.js";
import { useApp } from "../AuthContext.jsx";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const { login } = useApp();
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/auth/login", form);
      login(data);
      nav(data.role === "FARMER" ? "/farmer" : "/");
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <form className="card form" onSubmit={submit}>
      <h2>Login</h2>
      {error && <p className="error">{error}</p>}
      <input placeholder="Email" type="email" required value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <input placeholder="Password" type="password" required value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })} />
      <button className="btn">Login</button>
      <p className="muted">No account? <Link to="/register">Register</Link></p>
    </form>
  );
}
