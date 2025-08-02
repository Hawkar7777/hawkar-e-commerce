import { supabase } from "./supabase";

export async function placeOrder(
  userId,
  cartItems,
  totalAmount,
  shippingAddress,
  phone
) {
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert([
      {
        user_id: userId,
        total_amount: totalAmount,
        status: "pending",
        shipping_address: shippingAddress,
        phone: phone,
      },
    ])
    .select()
    .single();

  if (orderError) throw new Error("Failed to place order");

  const orderItems = cartItems.map((item) => ({
    order_id: order.id,
    product_id: item.id,
    quantity: item.quantity,
    price: item.price,
  }));

  const { error: itemError } = await supabase
    .from("order_items")
    .insert(orderItems);

  if (itemError) throw new Error("Failed to save order items");

  return order;
}
