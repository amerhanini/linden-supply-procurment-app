import React from "react";

const statusStyles = {
  draft: "bg-muted text-muted-foreground",
  active: "bg-signal/10 text-signal",
  sent: "bg-signal/10 text-signal",
  closed: "bg-muted text-muted-foreground",
  awarded: "bg-pass/10 text-pass",
  archived: "bg-muted text-muted-foreground",
  pending: "bg-warn/10 text-warn",
  processing: "bg-signal/10 text-signal",
  completed: "bg-pass/10 text-pass",
  failed: "bg-fail/10 text-fail",
  ai_draft: "bg-primary/10 text-primary",
  human_verified: "bg-pass/10 text-pass",
  rejected: "bg-fail/10 text-fail",
  vetted: "bg-pass/10 text-pass",
  blacklisted: "bg-fail/10 text-fail",
  signed: "bg-pass/10 text-pass",
  deposit_paid: "bg-pass/10 text-pass",
  in_production: "bg-signal/10 text-signal",
  shipped: "bg-warn/10 text-warn",
  delivered: "bg-pass/10 text-pass",
  cleared: "bg-pass/10 text-pass",
  held: "bg-fail/10 text-fail",
  released: "bg-pass/10 text-pass",
  info: "bg-signal/10 text-signal",
  warning: "bg-warn/10 text-warn",
  critical: "bg-fail/10 text-fail",
};

export default function StatusBadge({ status, className = "" }) {
  if (!status) return null;
  const style = statusStyles[status] || "bg-muted text-muted-foreground";
  const label = status.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-md ${style} ${className}`}>
      {label}
    </span>
  );
}