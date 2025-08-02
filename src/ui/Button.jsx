export function Button({ children, className = "", ...props }) {
  return (
    <button
      className={`w-full disabled:bg-blue-900 transition duration-200 font-semibold ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
