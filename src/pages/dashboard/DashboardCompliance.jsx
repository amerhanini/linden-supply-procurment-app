import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import EmptyState from "@/components/brand/EmptyState";
import { Shield, AlertTriangle, CheckCircle, Clock } from "lucide-react";

function daysUntil(dateStr) {
  if (!dateStr) return null;
  return Math.ceil((new Date(dateStr) - new Date()) / (1000 * 60 * 60 * 24));
}

function ExpiryBadge({ days }) {
  if (days === null) return <span className="text-concrete text-xs">—</span>;
  if (days < 0) return <span className="text-xs font-bold text-fail bg-fail/10 px-2 py-0.5 rounded">EXPIRED</span>;
  if (days <= 30) return <span className="text-xs font-bold text-fail bg-fail/10 px-2 py-0.5 rounded">{days}d</span>;
  if (days <= 60) return <span className="text-xs font-bold text-warn bg-warn/10 px-2 py-0.5 rounded">{days}d</span>;
  return <span className="text-xs text-pass bg-pass/10 px-2 py-0.5 rounded">{days}d</span>;
}

export default function DashboardCompliance() {
  const { data: manufacturers = [], isLoading } = useQuery({
    queryKey: ["manufacturers"],
    queryFn: () => base44.entities.Manufacturer.list(),
  });

  // Mock COI/W-9/license data — in production from ComplianceDoc entity
  const docs = manufacturers.flatMap(m => [
    { supplier: m.name, type: "COI", expires: "2025-08-15", status: "active" },
    { supplier: m.name, type: "W-9", expires: null, status: "on_file" },
    { supplier: m.name, type: "License", expires: "2026-03-01", status: "active" },
  ]);

  const expired = docs.filter(d => d.expires && daysUntil(d.expires) !== null && daysUntil(d.expires) < 0);
  const expiringSoon = docs.filter(d => d.expires && daysUntil(d.expires) !== null && daysUntil(d.expires) >= 0 && daysUntil(d.expires) <= 30);
  const current = docs.filter(d => !d.expires || (daysUntil(d.expires) !== null && daysUntil(d.expires) > 30));

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" /></div>;

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-display text-2xl md:text-3xl">Compliance Vault</h1>
        <p className="text-sm text-concrete mt-1">COI, W-9, and license expirations across all suppliers.</p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <Card className="border-fail/30"><CardContent className="p-5 flex items-center justify-between">
          <div><p className="text-xs text-concrete uppercase tracking-wider">Expired</p><p className="text-2xl font-bold font-mono-num text-fail mt-1">{expired.length}</p></div>
          <AlertTriangle className="w-6 h-6 text-fail" />
        </CardContent></Card>
        <Card className="border-warn/30"><CardContent className="p-5 flex items-center justify-between">
          <div><p className="text-xs text-concrete uppercase tracking-wider">Expiring ≤30d</p><p className="text-2xl font-bold font-mono-num text-warn mt-1">{expiringSoon.length}</p></div>
          <Clock className="w-6 h-6 text-warn" />
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center justify-between">
          <div><p className="text-xs text-concrete uppercase tracking-wider">Current</p><p className="text-2xl font-bold font-mono-num text-pass mt-1">{current.length}</p></div>
          <CheckCircle className="w-6 h-6 text-pass" />
        </CardContent></Card>
      </div>

      {manufacturers.length === 0 ? (
        <EmptyState icon={Shield} title="No supplier documents" description="Add suppliers to track compliance documentation and expiration dates." />
      ) : (
        <Card>
          <CardHeader className="border-b border-border py-4">
            <CardTitle className="text-sm font-display uppercase tracking-wider">Document Status</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-paper">
                  <th className="text-left px-5 py-3 text-xs font-display uppercase text-concrete">Supplier</th>
                  <th className="px-4 py-3 text-xs font-display uppercase text-concrete">Doc Type</th>
                  <th className="px-4 py-3 text-xs font-display uppercase text-concrete">Expires</th>
                  <th className="px-4 py-3 text-xs font-display uppercase text-concrete">Time Left</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {docs.map((doc, i) => {
                  const days = daysUntil(doc.expires);
                  return (
                    <tr key={i} className={`hover:bg-muted/30 transition-colors ${days !== null && days < 0 ? "bg-fail/5" : ""}`}>
                      <td className="px-5 py-3 font-medium">{doc.supplier}</td>
                      <td className="px-4 py-3 text-center text-concrete">{doc.type}</td>
                      <td className="px-4 py-3 text-center font-mono-num text-xs text-concrete">{doc.expires || "—"}</td>
                      <td className="px-4 py-3 text-center"><ExpiryBadge days={days} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}