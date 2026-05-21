import React from "react";

export default function MonoValue({ children, className = "", prefix = "$" }) {
  const display = typeof children === "number"
    ? `${prefix}${children.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : children;

  return (
    <span className={`font-mono-num ${className}`}>
      {display}
    </span>
  );
}