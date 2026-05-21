import React from "react";

export default function Logo({ className = "", size = "default" }) {
  const sizes = {
    sm: "text-lg",
    default: "text-xl",
    lg: "text-3xl",
    xl: "text-5xl",
  };

  return (
    <span className={`text-display tracking-tight ${sizes[size]} ${className}`}>
      LINDEN<span className="text-primary">SUPPLY</span>
    </span>
  );
}