import { useSelector, useDispatch } from "react-redux";
import { clearCart, removeFromCart } from "./cartSlice";
import { Link } from "react-router-dom";
import { Button } from "../../ui/Button";
import { useUser } from "../../hooks/useUser";
import { usePlaceOrder } from "./usePlaceOrder";
import { useState, useEffect } from "react";
import { useReverseGeolocation } from "../../hooks/useReverseGeoLocation";
import { Loader } from "../../ui/Loader";
import Map from "../../ui/Map";

export default function Cart() {
  const dispatch = useDispatch();
  const items = useSelector((state) => state.cart.items);
  const { user, isLoading: userLoading } = useUser();
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [isMapOpen, setIsMapOpen] = useState(false);

  const {
    coords,
    address: autoAddress,
    isLoading: locationLoading,
    resolveLocation,
    isGeolocationAvailable,
    isGeolocationEnabled,
  } = useReverseGeolocation();

  const { mutate: handlePlaceOrder, isPending } = usePlaceOrder();

  useEffect(() => {
    if (autoAddress && !address) setAddress(autoAddress);
  }, [autoAddress, address]);

  const totalAmount = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  function handleOrderClick() {
    if (!user) return;

    handlePlaceOrder({
      userId: user.id,
      items,
      totalAmount,
      shippingAddress: address,
      phone,
    });
  }

  if (items.length === 0)
    return (
      <div className="text-center mt-24">
        <p className="text-xl mb-6">🛒 Your cart is empty.</p>
        <Link
          to="/shop"
          className="inline-block bg-blue-600 hover:bg-blue-700 transition text-white font-semibold px-6 py-3 rounded-md shadow"
        >
          Browse Products
        </Link>
      </div>
    );

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-8 bg-blue-600 text-yellow-300 rounded-lg shadow-lg mt-12">
      <h1 className="text-3xl font-extrabold mb-6 flex items-center gap-3">
        🛒 My Cart ({items.length} {items.length === 1 ? "item" : "items"})
      </h1>

      <ul className="divide-y divide-yellow-400 rounded-md border border-yellow-400 overflow-hidden">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-center gap-6 p-4 hover:bg-blue-700 transition"
          >
            {/* Larger image */}
            <img
              src={item.image_url}
              alt={item.name}
              className="w-28 h-28 object-cover rounded-lg border border-yellow-200"
            />

            <div className="flex-1 min-w-0 space-y-1">
              <p className="font-semibold text-xl truncate">{item.name}</p>
              {/* Larger quantity text */}
              <p className="text-yellow-200 text-lg">Qty: {item.quantity}</p>
              {/* Larger price */}
              <p className="font-bold text-xl text-yellow-100">
                ${(item.price * item.quantity).toFixed(2)}
              </p>
            </div>

            {/* Right-aligned smaller Remove button */}
            <div className="ml-auto self-center">
              <Button
                onClick={() => dispatch(removeFromCart(item.id))}
                className="bg-red-600 hover:bg-red-700 text-white px-2 py-1 text-3xl rounded shadow transition"
              >
                Remove
              </Button>
            </div>
          </li>
        ))}
      </ul>

      <div className="flex justify-between items-center p-5 bg-blue-700 rounded-lg shadow-inner">
        <p className="text-2xl font-bold">Total: ${totalAmount.toFixed(2)}</p>
        <Button
          onClick={() => dispatch(clearCart())}
          className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-md shadow-md font-semibold transition"
        >
          Clear Cart
        </Button>
      </div>

      {/* Shipping Address */}
      <div className="space-y-5">
        <label className="font-semibold block text-lg">Shipping Address</label>

        <div>
          <input
            type="text"
            disabled
            value={address}
            placeholder="Choose Your address"
            className="w-full border border-yellow-300 text-black placeholder:text-yellow-200/70 px-5 py-3 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-yellow-300 transition"
          />
        </div>

        {/* MAP - appears ABOVE buttons */}
        {isMapOpen && (
          <Map
            onSelect={async ({ lat, lng }) => {
              const res = await fetch(
                `https://api.opencagedata.com/geocode/v1/json?q=${lat}+${lng}&key=16b292c73ec449df96cc7e7dee59883f`
              );
              const data = await res.json();
              const formatted = data?.results?.[0]?.formatted || "";
              if (formatted) {
                setAddress(formatted);
                setIsMapOpen(false);
              } else {
                alert("Couldn't fetch address.");
              }
            }}
          />
        )}

        {/* BUTTONS - My Location & Choose From Map */}
        <div className="flex gap-3 items-stretch justify-center ">
          <Button
            disabled={!!address || locationLoading || !coords || isMapOpen}
            onClick={resolveLocation}
            className="bg-yellow-300 hover:bg-yellow-400 text-black px-5 py-3 rounded-lg shadow-md transition disabled:opacity-50 min-h-[48px]"
          >
            {locationLoading ? <Loader /> : "📍 My Location"}
          </Button>

          <Button
            onClick={() => setIsMapOpen((open) => !open)}
            className="bg-yellow-100 hover:bg-yellow-200 text-black px-5 py-3 rounded-lg shadow-md transition min-h-[48px]"
          >
            {isMapOpen ? "Cancel" : "🗺️ Choose from Map"}
          </Button>
        </div>

        {!isGeolocationAvailable && (
          <p className="text-sm text-red-300 font-medium mt-1">
            Geolocation not supported by your browser.
          </p>
        )}
        {!isGeolocationEnabled && (
          <p className="text-sm text-yellow-200 font-medium mt-1">
            Please enable location in your browser settings.
          </p>
        )}
      </div>

      {/* Phone Number */}
      <div className="space-y-1">
        <label className="font-semibold block text-lg">Phone Number</label>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Your phone number"
          className="w-full border border-yellow-300 text-black px-5 py-3 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-yellow-300 transition"
        />
      </div>

      <div className="text-right">
        <Button
          onClick={handleOrderClick}
          disabled={
            isPending ||
            userLoading ||
            !user ||
            !address.trim() ||
            !phone.trim()
          }
          className="bg-yellow-300 hover:bg-yellow-400 text-black px-7 py-3 rounded-lg font-semibold shadow-lg transition disabled:opacity-60"
        >
          {isPending ? "Placing Order..." : "Place Order"}
        </Button>
      </div>
    </div>
  );
}
