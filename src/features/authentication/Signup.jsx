import { useState } from "react";
import { useSignup } from "./useAuth";
import { Input } from "../../ui/Input";
import { Button } from "../../ui/Button";
import { FiMail, FiLock, FiUser } from "react-icons/fi";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { Loader } from "../../ui/Loader";

function Signup() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("customer");
  const signup = useSignup();

  const handleSubmit = (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    signup.mutate({ username, email, password, role });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#7D7784] to-[#B6A6CA] dark:from-[#7D7784] dark:to-[#B6A6CA]">
      <div className="absolute inset-0 bg-black/30 dark:bg-black/30 z-0" />
      <form
        onSubmit={handleSubmit}
        className="backdrop-blur-2xl bg-white/60 dark:bg-gray-900/60 border border-white/30 dark:border-white/10 p-8 sm:p-12 md:p-14 lg:p-16 rounded-[2rem] shadow-2xl w-full max-w-md sm:max-w-xl md:max-w-2xl"
      >
        <h2 className="text-3xl font-extrabold text-center text-gray-900 dark:text-white mb-4">
          Create Account
        </h2>

        <p className="text-center text-gray-700 dark:text-gray-300 mb-6">
          Join us to explore more features
        </p>

        {/* Username */}
        <div className="relative mb-6">
          <label>
            <FiUser className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          </label>
          <Input
            type="text"
            placeholder="Username"
            className="pl-12 py-4 text-[1.8rem] rounded-2xl"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            id="username"
            required
          />
        </div>

        {/* Email */}
        <div className="relative mb-6">
          <label htmlFor="email">
            <FiMail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          </label>
          <Input
            type="email"
            placeholder="Email"
            className="pl-12 py-4 text-[1.8rem] rounded-2xl"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            id="email"
            required
          />
        </div>

        {/* Password */}
        <div className="relative mb-6">
          <label htmlFor="password">
            <FiLock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          </label>
          <Input
            type="password"
            placeholder="Password"
            className="pl-12 py-4 text-[1.8rem]  rounded-2xl"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            id="password"
            required
          />
        </div>

        {/* Confirm Password */}
        <div className="relative mb-6">
          <label htmlFor="confirmPassword">
            <FiLock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          </label>
          <Input
            type="password"
            placeholder="Confirm Password"
            className="pl-12 py-4 text-[1.8rem]  rounded-2xl"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            id="confirmPassword"
            required
          />
        </div>

        {/* Role Selection */}
        <div className="mb-6">
          <select
            className="w-full px-4 py-4 text-[1.8rem] rounded-2xl border border-gray-300"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            required
          >
            <option value="customer">Customer</option>
            <option value="vendor">Vendor</option>
          </select>
        </div>

        <Button
          disabled={signup.isPending}
          className="w-full py-4 sm:py-5 rounded-2xl bg-blue-600 hover:bg-blue-700 transition duration-200 text-white font-semibold text-lg sm:text-2xl flex justify-center items-center gap-2"
        >
          {signup.isPending ? <Loader /> : "Sign Up"}
        </Button>

        <p className="mt-8 text-gray-700 dark:text-gray-400 text-[1.4rem]] text-center">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-blue-700 dark:text-blue-400 hover:underline font-semibold"
          >
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}
export default Signup;
