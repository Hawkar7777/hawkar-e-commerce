export default function MetricCard({
  title,
  value,
  icon: Icon,
  bgColor = "bg-blue-100",
  iconColor = "text-blue-700",
}) {
  return (
    <div className={`${bgColor} p-4 rounded shadow-sm flex items-center gap-4`}>
      {Icon && (
        <div className={`text-4xl ${iconColor}`}>
          <Icon />
        </div>
      )}
      <div>
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-2xl font-bold">{value}</p>
      </div>
    </div>
  );
}
