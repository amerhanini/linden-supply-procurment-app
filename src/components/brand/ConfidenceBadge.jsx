import React from "react";

export default function ConfidenceBadge({ score }) {
  if (score == null) return null;
  const pct = (score * 100).toFixed(0);
  let color = "bg-pass/10 text-pass";
  if (score < 0.85) color = "bg-fail/10 text-fail";
  else if (score < 0.92) color = "bg-warn/10 text-warn";

  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-xs font-mono-num font-medium rounded-md ${color}`}>
      {pct}%
    </span>
  );
}