import { useState } from "react";
import { useLogin } from "./useAuth";
import { Input } from "../../ui/Input";
import { Button } from "../../ui/Button";
import { FiMail, FiLock } from "react-icons/fi";
import { Link } from "react-router-dom";
import { Loader } from "../../ui/Loader";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const login = useLogin();

  const handleSubmit = (e) => {
    e.preventDefault();
    login.mutate({ email, password });
  };

  return (
    <div
      className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-200 via-gray-100 to-rose-200 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800 bg-cover bg-center"
      style={{ backgroundImage: `url('/tiny-cart-background.avif')` }}
    >
      <div className="absolute inset-0 bg-black/30 dark:bg-black/30 z-0" />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 backdrop-blur-2xl bg-white/60 dark:bg-gray-900/60 border border-white/30 dark:border-white/10 p-8 sm:p-12 md:p-14 lg:p-16 rounded-[2rem] shadow-2xl w-full max-w-md sm:max-w-xl md:max-w-2xl"
      >
        <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-center text-gray-900 dark:text-white mb-4 sm:mb-6">
          Welcome Back
        </h2>

        <p className="text-center text-gray-700 dark:text-gray-300 mb-6 sm:mb-10 text-base sm:text-lg md:text-xl">
          Please log in to your account
        </p>

        <div className="relative mb-6 sm:mb-8">
          <label htmlFor="email">
            <FiMail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 sm:w-6 sm:h-6" />
          </label>
          <Input
            type="email"
            placeholder="Email"
            className="pl-12 sm:pl-14 py-4 sm:py-5 text-lg sm:text-2xl rounded-2xl"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            id="email"
          />
        </div>

        <div className="relative mb-8 sm:mb-10">
          <label htmlFor="password">
            <FiLock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 sm:w-6 sm:h-6" />
          </label>
          <Input
            type="password"
            placeholder="Password"
            className="pl-12 sm:pl-14 py-4 sm:py-5 text-lg sm:text-2xl rounded-2xl"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            id="password"
          />
        </div>

        <Button
          disabled={login.isPending}
          className="w-full py-4 sm:py-5 rounded-2xl bg-blue-600 hover:bg-blue-700 transition duration-200 text-white font-semibold text-lg sm:text-2xl flex justify-center items-center gap-2"
        >
          {login.isPending ? (
            <>
              <Loader />
            </>
          ) : (
            "Login"
          )}
        </Button>

        <p className="mt-8 sm:mt-10 text-gray-700 dark:text-gray-400 text-sm sm:text-[1.4rem] flex justify-center items-center gap-2 sm:gap-3">
          Don’t have an account?
          <Link
            to="/signup"
            className="text-blue-700 dark:text-blue-400 hover:underline font-semibold"
          >
            Sign up
          </Link>
        </p>
      </form>
    </div>
  );
}

export default Login;
