import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "../../services/supabase";
import Spinner from "../../components/Spinner";

export default function OrderDetails() {
  const { orderId } = useParams();

  const {
    data: order,
    isPending,
    error,
  } = useQuery({
    queryKey: ["order", orderId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select(
          `
          id,
          total_amount,
          status,
          created_at,
          shipping_address,
          phone,
          order_items (
            id,
            quantity,
            price,
            product:products (
              name,
              image_url
            )
          )
        `
        )
        .eq("id", orderId)
        .single();

      if (error) throw new Error("Order not found");
      return data;
    },
  });

  if (isPending) return <Spinner />;

  if (error)
    return (
      <p className="p-8 text-red-600 text-center font-semibold text-xl">
        ❌ {error.message}
      </p>
    );

  return (
    <div className="max-w-4xl mx-auto p-12 bg-blue-600 rounded-2xl shadow-lg mt-16 text-yellow-300">
      <Link
        to="/shop/orders"
        className="inline-flex items-center gap-2 bg-yellow-300 text-blue-700 px-6 py-3 rounded-xl shadow hover:bg-yellow-400 transition font-semibold text-lg"
      >
        ← Back
      </Link>

      <h1 className="text-4xl md:text-5xl font-extrabold mt-8 mb-4 flex items-center gap-3 text-yellow-300">
        🧾 Order #{order.id.slice(0, 6).toUpperCase()}
      </h1>

      <div className="flex flex-wrap gap-8 text-yellow-100 text-lg md:text-xl font-medium">
        <p>
          <strong>Date:</strong>{" "}
          {new Date(order.created_at).toLocaleDateString()}
        </p>
        <p>
          <strong>Status:</strong>{" "}
          <span
            className={`inline-block px-4 py-2 rounded-full text-white text-lg ${
              order.status.toLowerCase() === "completed"
                ? "bg-green-600"
                : order.status.toLowerCase() === "pending"
                ? "bg-yellow-500"
                : "bg-gray-500"
            }`}
          >
            {order.status}
          </span>
        </p>
      </div>

      {/* Shipping Info */}
      <section className="mt-10 border-t-2 border-yellow-300 pt-8 space-y-3 text-xl text-yellow-200">
        <p>
          <strong>Shipping Address:</strong> {order.shipping_address}
        </p>
        <p>
          <strong>Phone:</strong> {order.phone}
        </p>
      </section>

      {/* Ordered Items */}
      <section className="mt-12">
        <h2 className="text-3xl md:text-4xl font-semibold mb-6 text-yellow-300">
          🛒 Ordered Items
        </h2>
        <div className="divide-y-2 divide-yellow-300 border-2 border-yellow-300 rounded-lg overflow-hidden">
          {order.order_items.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-6 p-6 bg-blue-700 hover:bg-blue-800 transition text-yellow-200"
            >
              <img
                src={item.product.image_url}
                alt={item.product.name}
                className="w-28 h-28 rounded-lg object-cover border-2 border-yellow-300 shadow-md"
              />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-xl md:text-2xl truncate">
                  {item.product.name}
                </p>
                <p className="text-yellow-400 mt-2 text-lg">
                  Qty: {item.quantity} × ${item.price.toFixed(2)}
                </p>
              </div>
              <p className="font-bold text-2xl md:text-3xl min-w-[100px] text-right text-yellow-100">
                ${(item.quantity * item.price).toFixed(2)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="text-right mt-10 text-3xl md:text-4xl font-extrabold text-yellow-300">
        Total: ${order.total_amount.toFixed(2)}
      </div>
    </div>
  );
}
