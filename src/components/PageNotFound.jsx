import { useNavigate } from "react-router-dom";
import { Button } from "../ui/Button";

export default function PageNotFound() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-center px-4">
      <h1 className="text-6xl font-bold text-blue-900 mb-4">404</h1>
      <p className="text-xl text-gray-600 mb-8">Page Not Found</p>
      <div>
        <Button
          onClick={() => navigate(-1)}
          className="px-6 py-3 bg-blue-900 text-white font-semibold rounded-lg hover:bg-blue-800 transition"
        >
          Go Back
        </Button>
      </div>
    </div>
  );
}
