export function Input({ className = "", ...props }) {
  return (
    <input
      className={`w-full border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 
        focus:outline-none focus:ring-2 focus:ring-blue-500
        ${className}`}
      {...props}
    />
  );
}
