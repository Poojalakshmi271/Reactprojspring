import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { errMsg } from "../api.js";
import { useApp } from "../AuthContext.jsx";

export default function Register() {
  const [form, setForm] = useState({
    name: "", email: "", password: "", phone: "", village: "", role: "BUYER",
  });
  const [error, setError] = useState("");
  const { login } = useApp();
  const nav = useNavigate();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/auth/register", form);
      login(data);
      nav(data.role === "FARMER" ? "/farmer" : "/");
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <form className="card form" onSubmit={submit}>
      <h2>Create account</h2>
      {error && <p className="error">{error}</p>}
      <select value={form.role} onChange={set("role")}>
        <option value="BUYER">I am a Buyer</option>
        <option value="FARMER">I am a Farmer</option>
      </select>
      <input placeholder="Full name" required value={form.name} onChange={set("name")} />
      <input placeholder="Email" type="email" required value={form.email} onChange={set("email")} />
      <input placeholder="Password (min 6)" type="password" required value={form.password} onChange={set("password")} />
      <input placeholder="Phone" value={form.phone} onChange={set("phone")} />
      <input placeholder="Village / Town" value={form.village} onChange={set("village")} />
      <button className="btn">Register</button>
    </form>
  );
}
