import { ReactNode } from "react";

const KPICard = ({
  title,
  amount,
  icon,
  color,
  subtitle,
}: {
  title: string;
  amount: string;
  icon: ReactNode;
  color: "primary" | "orange" | "purple" | "green";
  subtitle?: string;
}) => {
  const colorMap = {
    primary: {
      iconBg: "bg-blue-50",
      iconText: "text-blue-600",
      accent: "border-l-blue-500",
    },
    orange: {
      iconBg: "bg-orange-50",
      iconText: "text-orange-600",
      accent: "border-l-orange-500",
    },
    purple: {
      iconBg: "bg-purple-50",
      iconText: "text-purple-600",
      accent: "border-l-purple-500",
    },
    green: {
      iconBg: "bg-emerald-50",
      iconText: "text-emerald-600",
      accent: "border-l-emerald-500",
    },
  };

  const colors = colorMap[color];

  return (
    <div
      className={`bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow border-l-4 ${colors.accent}`}
    >
      <div
        className={`p-3 rounded-xl ${colors.iconBg} ${colors.iconText} flex items-center justify-center shrink-0`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-1">
          {title}
        </p>
        <h3 className="text-gray-900 text-2xl font-bold tracking-tight">
          {amount}
        </h3>
        {subtitle && (
          <p className="text-gray-400 text-xs mt-0.5">{subtitle}</p>
        )}
      </div>
    </div>
  );
};

export default KPICard;
