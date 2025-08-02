export function Loader({
  className = "",
  size = "w-4 h-4",
  border = "border-4",
}) {
  return (
    <span
      className={`inline-block ${size} ${border} border-white border-t-transparent rounded-full animate-spin ${className}`}
    />
  );
}
