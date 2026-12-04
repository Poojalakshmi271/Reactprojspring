import { createContext, useContext, useState } from "react";

const Ctx = createContext();
export const useApp = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const s = localStorage.getItem("user");
    return s ? JSON.parse(s) : null;
  });
  const [cart, setCart] = useState([]); // [{product, quantity}]

  const login = (data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data));
    setUser(data);
  };
  const logout = () => {
    localStorage.clear();
    setUser(null);
    setCart([]);
  };

  const addToCart = (product, quantity = 1) =>
    setCart((c) => {
      const found = c.find((i) => i.product.id === product.id);
      if (found)
        return c.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + quantity } : i
        );
      return [...c, { product, quantity }];
    });
  const setQty = (id, quantity) =>
    setCart((c) => c.map((i) => (i.product.id === id ? { ...i, quantity } : i)));
  const removeFromCart = (id) => setCart((c) => c.filter((i) => i.product.id !== id));
  const clearCart = () => setCart([]);

  return (
    <Ctx.Provider value={{ user, login, logout, cart, addToCart, setQty, removeFromCart, clearCart }}>
      {children}
    </Ctx.Provider>
  );
}
