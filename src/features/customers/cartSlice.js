// features/cart/cartSlice.js
import { createSlice } from "@reduxjs/toolkit";

// Helper function to get cart key by user ID
function getCartKey() {
  try {
    const user = JSON.parse(localStorage.getItem("auth"))?.user;
    return user?.id ? `cartItems-${user.id}` : "cartItems-guest";
  } catch {
    return "cartItems-guest";
  }
}

const cartKey = getCartKey();
const savedCart = JSON.parse(localStorage.getItem(cartKey)) || [];

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    items: savedCart,
  },
  reducers: {
    addToCart(state, action) {
      const product = action.payload;
      const existing = state.items.find((item) => item.id === product.id);
      if (existing) {
        existing.quantity += 1;
      } else {
        state.items.push({ ...product, quantity: 1 });
      }
      localStorage.setItem(cartKey, JSON.stringify(state.items));
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((item) => item.id !== action.payload);
      localStorage.setItem(cartKey, JSON.stringify(state.items));
    },
    clearCart(state) {
      state.items = [];
      localStorage.setItem(cartKey, JSON.stringify([]));
    },
    setCartItems(state, action) {
      state.items = action.payload;
      localStorage.setItem(cartKey, JSON.stringify(state.items));
    },
  },
});

export const { addToCart, removeFromCart, clearCart, setCartItems } =
  cartSlice.actions;
export default cartSlice.reducer;
