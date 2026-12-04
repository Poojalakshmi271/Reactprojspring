import { Routes, Route, Link, Navigate, useNavigate } from "react-router-dom";
import { useApp } from "./AuthContext.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Home from "./pages/Home.jsx";
import Cart from "./pages/Cart.jsx";
import MyOrders from "./pages/MyOrders.jsx";
import FarmerDashboard from "./pages/FarmerDashboard.jsx";

function Protected({ role, children }) {
  const { user } = useApp();
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return children;
}

function Navbar() {
  const { user, logout, cart } = useApp();
  const nav = useNavigate();
  return (
    <header className="navbar">
      <Link to="/" className="brand">🌾 Farm Market</Link>
      <nav>
        <Link to="/">Shop</Link>
        {user?.role === "BUYER" && (
          <>
            <Link to="/cart">Cart ({cart.length})</Link>
            <Link to="/orders">My Orders</Link>
          </>
        )}
        {user?.role === "FARMER" && <Link to="/farmer">Dashboard</Link>}
        {user ? (
          <>
            <span className="muted">Hi, {user.name}</span>
            <button className="btn small" onClick={() => { logout(); nav("/"); }}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </nav>
    </header>
  );
}

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/cart" element={<Protected role="BUYER"><Cart /></Protected>} />
          <Route path="/orders" element={<Protected role="BUYER"><MyOrders /></Protected>} />
          <Route path="/farmer" element={<Protected role="FARMER"><FarmerDashboard /></Protected>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </>
  );
}
