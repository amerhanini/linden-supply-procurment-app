import React from "react";
import { TrendingDown } from "lucide-react";

export default function SavingsBadge({ amount, pct, size = "default" }) {
  const sizes = {
    sm: "text-xs px-2 py-0.5",
    default: "text-sm px-3 py-1",
    lg: "text-base px-4 py-1.5",
  };

  return (
    <span className={`inline-flex items-center gap-1.5 bg-pass/10 text-pass font-mono-num font-semibold rounded-md ${sizes[size]}`}>
      <TrendingDown className="w-3.5 h-3.5" />
      {amount != null && (
        <span>${Number(amount).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</span>
      )}
      {pct != null && (
        <span>({Number(pct).toFixed(1)}%)</span>
      )}
    </span>
  );
}