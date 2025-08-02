import { useState, useRef, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { AiOutlineBell } from "react-icons/ai";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

import useUserProfile from "../hooks/useUserProfile";
import useNotifications from "../hooks/useNotifications";
import { supabase } from "../services/supabase";
import { markNotificationAsRead } from "../services/notificationService";

import Modal from "./Modal";
import { Button } from "../ui/Button";
import Spinner from "../components/Spinner";
import { FaSignOutAlt, FaUser } from "react-icons/fa";

export default function Header() {
  const userId = useSelector((state) => state.auth.user?.id);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    data: profile,
    isLoading: profileLoading,
    refetch: refetchProfile,
  } = useUserProfile(userId);

  const { data: notifications = [], isLoading: notifLoading } =
    useNotifications(userId);

  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [error, setError] = useState("");

  const menuRef = useRef();

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };

    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuOpen]);

  if (profileLoading || notifLoading) return <Spinner />;

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleProfileClick = () => {
    setUsername(profile?.username);
    setAvatar(null);
    setModalOpen(true);
    setMenuOpen(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    dispatch({ type: "auth/logout" });
  };

  const handleSubmit = async () => {
    setError("");

    const { data: existing, error: checkError } = await supabase
      .from("users")
      .select("id")
      .eq("username", username)
      .neq("id", userId)
      .maybeSingle();

    if (checkError) return setError(checkError.message);
    if (existing) return setError("Username already taken");

    let avatar_url = profile.avatar_url;
    if (avatar) {
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("user-avatars")
        .upload(`avatars/${userId}-${Date.now()}`, avatar, { upsert: true });

      if (uploadError) return setError(uploadError.message);

      avatar_url = supabase.storage
        .from("user-avatars")
        .getPublicUrl(uploadData.path).data.publicUrl;
    }

    const { error: updateError } = await supabase
      .from("users")
      .update({ username, avatar_url })
      .eq("id", userId);

    if (updateError) return setError(updateError.message);

    await refetchProfile();
    setModalOpen(false);
  };

  return (
    <header className="flex flex-col sm:flex-row justify-between items-center bg-white shadow-md px-8 py-5 rounded-md mb-6 relative">
      <div className="mb-3 sm:mb-0 text-center sm:text-left">
        <h1 className="text-2xl font-bold text-gray-900">
          {profile?.username}
        </h1>
        <p className="text-2xl text-gray-500 truncate max-w-xs">
          {profile?.email}
        </p>
      </div>

      <div className="flex items-center gap-6 relative">
        <button
          className="relative"
          onClick={() => setNotifOpen(true)}
          aria-label="Notifications"
        >
          <AiOutlineBell className="text-3xl text-blue-600 hover:text-blue-800 transition" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
              {unreadCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setMenuOpen((o) => !o)}
          className="focus:outline-none rounded-full border-2 border-transparent hover:border-blue-500 transition"
          aria-label="User menu"
        >
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt="Profile"
              className="w-12 h-12 rounded-full object-cover shadow-sm"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-gray-300 shadow-inner" />
          )}
        </button>

        {menuOpen && (
          <div
            ref={menuRef}
            className="absolute right-0 top-16 w-48 bg-blue-600 border border-gray-200 rounded-lg shadow-lg z-20 ring-1 ring-black ring-opacity-5"
          >
            <Button
              className="flex items-center gap-2 w-full text-left px-6 py-4 text-yellow-300 text-2xl hover:bg-blue-700 transition rounded-t-lg"
              onClick={handleProfileClick}
            >
              <FaUser />
              Profile
            </Button>
            <Button
              className="flex items-center gap-2 w-full text-left px-6 py-4 text-yellow-300 text-2xl hover:bg-blue-700 transition rounded-b-lg"
              onClick={handleLogout}
            >
              <FaSignOutAlt />
              Logout
            </Button>
          </div>
        )}
      </div>

      {/* Profile Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Edit Profile"
      >
        <div className="space-y-10 p-8 bg-blue-600 rounded-xl text-yellow-300">
          {/* Avatar Upload */}
          <div className="flex justify-center">
            <label
              htmlFor="avatar-upload"
              className="cursor-pointer relative rounded-full overflow-hidden border-4 border-yellow-300 hover:border-yellow-400 transition"
            >
              <input
                id="avatar-upload"
                type="file"
                hidden
                accept="image/*"
                onChange={(e) => setAvatar(e.target.files[0])}
              />
              <img
                src={
                  avatar
                    ? URL.createObjectURL(avatar)
                    : profile?.avatar_url || "/default-avatar.png"
                }
                alt="Avatar"
                className="w-40 h-40 object-cover rounded-full"
              />
              <div className="absolute inset-0 bg-black bg-opacity-30 opacity-0 hover:opacity-100 flex items-center justify-center text-yellow-300 text-xl font-semibold transition">
                Change
              </div>
            </label>
          </div>

          {/* Username Input */}
          <div>
            <label
              htmlFor="username"
              className="block text-2xl font-semibold mb-3"
            >
              Username
            </label>
            <input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full border border-yellow-300 bg-blue-700 text-yellow-200 rounded-lg px-6 py-4 text-2xl focus:outline-none focus:ring-2 focus:ring-yellow-300 transition"
              placeholder="Enter your username"
            />
          </div>

          {/* User Info Section */}
          <div className="space-y-4 text-2xl">
            <p>
              <span className="font-semibold">Email:</span> {profile?.email}
            </p>
            <p className="capitalize">
              <span className="font-semibold">Role:</span> {profile?.role}
            </p>
            <p>
              <span className="font-semibold">Created At:</span>{" "}
              {new Date(profile?.created_at).toLocaleDateString()}
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <p className="text-red-400 text-2xl font-medium">{error}</p>
          )}

          {/* Save Button */}
          <Button
            onClick={handleSubmit}
            className="w-full bg-yellow-300 text-blue-900 py-4 rounded-xl hover:bg-yellow-400 transition text-2xl font-bold"
          >
            Save Changes
          </Button>
        </div>
      </Modal>

      {/* Notifications Modal */}
      <Modal
        isOpen={notifOpen}
        onClose={() => setNotifOpen(false)}
        title="Notifications"
      >
        <div className="bg-blue-600 text-yellow-300 rounded-2xl p-6 sm:p-8 max-h-[80dvh] overflow-y-auto shadow-2xl space-y-6 text-3xl sm:text-xl">
          {notifications.length === 0 ? (
            <p className="text-yellow-100 text-center text-lg font-medium">
              🎉 You have no notifications.
            </p>
          ) : (
            <ul className="space-y-6">
              {notifications.map((n) => (
                <li
                  key={n.id}
                  onClick={async () => {
                    try {
                      if (!n.is_read) {
                        await markNotificationAsRead(n.id);
                        queryClient.invalidateQueries([
                          "notifications",
                          userId,
                        ]);
                      }
                      setNotifOpen(false);

                      if (n.order_id) {
                        if (profile?.role === "vendor") {
                          navigate(`/vendor/orders/${n.order_id}`);
                        } else {
                          navigate(`/shop/orders/${n.order_id}`);
                        }
                      } else if (n.product_id) {
                        if (profile?.role === "vendor") {
                          navigate(`/vendor/products/${n.product_id}`);
                        } else {
                          navigate(`/shop/products/${n.product_id}`);
                        }
                      }
                    } catch (err) {
                      console.error(err.message);
                    }
                  }}
                  className={`p-6 rounded-xl border-2 cursor-pointer transition-all duration-150
              ${
                n.is_read
                  ? "bg-blue-500 border-blue-400 hover:bg-blue-400"
                  : "bg-yellow-300 text-blue-900 border-yellow-200 hover:bg-yellow-200"
              }`}
                >
                  <p className="font-extrabold text-3xl mb-1">{n.title}</p>
                  <p className="text-2xl leading-snug mb-2">{n.message}</p>
                  <p className="text-xl text-blue-900">
                    {new Date(n.created_at).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Modal>
    </header>
  );
}
