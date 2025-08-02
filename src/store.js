// store.js
import { configureStore, combineReducers } from "@reduxjs/toolkit";
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";
import storage from "redux-persist/lib/storage"; // uses localStorage

import authReducer from "./features/authentication/authSlice";
import cartReducer from "./features/customers/cartSlice";

// Combine all slices
const rootReducer = combineReducers({
  auth: authReducer,
  cart: cartReducer,
  // add more reducers here
});

// Redux Persist config (persist all)
const persistConfig = {
  key: "root",
  storage,
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

// Create store
const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

// Create and export persistor
export const persistor = persistStore(store);

// Default export for compatibility
export default store;
