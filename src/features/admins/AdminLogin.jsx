import { useState } from "react";
import { useLogin } from "../authentication/useAuth";
import { Input } from "../../ui/Input";
import { Button } from "../../ui/Button";
import { FiMail, FiLock } from "react-icons/fi";
import { Loader } from "../../ui/Loader";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const login = useLogin("admin"); // 🔥 We'll support role-based routing here

  const handleSubmit = (e) => {
    e.preventDefault();
    login.mutate({ email, password });
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-blue-200 dark:from-gray-800 dark:to-gray-900">
      <form
        onSubmit={handleSubmit}
        className="relative z-10 backdrop-blur-2xl bg-white/60 dark:bg-gray-900/60 border border-white/30 dark:border-white/10 p-10 rounded-[2rem] shadow-2xl w-full max-w-md"
      >
        <h2 className="text-4xl font-bold text-center text-gray-900 dark:text-white mb-6">
          Admin Login
        </h2>

        <div className="relative mb-6">
          <label htmlFor="email">
            <FiMail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
          </label>
          <Input
            type="email"
            placeholder="Admin Email"
            className="pl-12 py-4 text-lg rounded-2xl"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            id="email"
          />
        </div>

        <div className="relative mb-8">
          <label htmlFor="password">
            <FiLock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
          </label>
          <Input
            type="password"
            placeholder="Password"
            className="pl-12 py-4 text-lg rounded-2xl"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            id="password"
          />
        </div>

        <Button
          disabled={login.isPending}
          className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-700 transition text-white font-semibold text-lg flex justify-center items-center gap-2"
        >
          {login.isPending ? <Loader /> : "Login as Admin"}
        </Button>
      </form>
    </div>
  );
}

export default AdminLogin;
