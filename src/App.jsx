import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { ToastContainer } from "react-toastify";
import { Provider } from "react-redux";
import "react-toastify/dist/ReactToastify.css";

import store from "./store";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./features/authentication/Login";
import Signup from "./features/authentication/Signup";
import VendorDashboard from "./features/vendors/VendorDashboard";
import VendorLayout from "./features/vendors/VendorLayout";
import MyProducts from "./features/vendors/MyProducts";
import AddProduct from "./features/vendors/AddProduct";
import ProductDetails from "./ui/ProductDetails";
import EditProduct from "./features/vendors/EditProduct";

import VendorOrders from "./features/vendors/VendorOrders";
import VendorOrderDetails from "./features/vendors/VendorOrderDetails";

import ShopLayout from "./features/customers/ShopLayout";
import Shop from "./features/customers/Shop";
import Cart from "./features/customers/Cart";
import CustomerOrders from "./features/customers/CustomerOrders";
import OrderDetails from "./features/customers/OrderDetails";

import PageNotFound from "./components/PageNotFound";
import AdminLogin from "./features/admins/AdminLogin";
import AdminDashboard from "./features/admins/AdminDashboard";
import AdminLayout from "./features/admins/AdminLayout";
import AdminVendors from "./features/admins/AdminVendors";
import AdminOrders from "./features/admins/AdminOrders";
import AdminProducts from "./features/admins/AdminProducts";
import AdminCustomers from "./features/admins/AdminCustomers";
import AdminAdd from "./features/admins/AdminAdd";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 0,
    },
  },
});

function App() {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Routes>
            <Route index element={<Navigate to="/login" />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Vendor Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={["vendor"]} />}>
              <Route path="/vendor" element={<VendorLayout />}>
                <Route path="dashboard" element={<VendorDashboard />} />
                <Route path="add-product" element={<AddProduct />} />
                <Route path="products" element={<MyProducts />} />
                <Route
                  path="products/:productId"
                  element={<ProductDetails role="vendor" />}
                />
                <Route
                  path="products/:productId/edit"
                  element={<EditProduct />}
                />
                <Route path="orders" element={<VendorOrders />} />
                <Route
                  path="orders/:orderId"
                  element={<VendorOrderDetails />}
                />
              </Route>
            </Route>

            {/* Customer Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
              <Route path="/shop" element={<ShopLayout />}>
                <Route index element={<Shop />} />
                <Route
                  path=":productId"
                  element={<ProductDetails role="customer" />}
                />
                <Route path="cart" element={<Cart />} />
                <Route path="orders" element={<CustomerOrders />} />
                <Route path="orders/:orderId" element={<OrderDetails />} />
              </Route>
            </Route>

            <Route path="/admin/login" element={<AdminLogin />} />

            <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="customers" element={<AdminCustomers />} />
                <Route path="vendors" element={<AdminVendors />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="add-admin" element={<AdminAdd />} />
              </Route>
            </Route>

            <Route path="*" element={<PageNotFound />} />
          </Routes>
        </BrowserRouter>

        <ToastContainer
          position="top-center"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
          toastClassName="rounded-xl shadow-md bg-yellow-300 text-blue-600 px-4 py-3 sm:px-6 sm:py-4 max-w-[90vw] sm:max-w-md"
          bodyClassName="text-sm font-medium"
        />

        {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
      </QueryClientProvider>
    </Provider>
  );
}

export default App;
