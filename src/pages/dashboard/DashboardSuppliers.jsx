import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import StatusBadge from "@/components/brand/StatusBadge";
import EmptyState from "@/components/brand/EmptyState";
import { Package, AlertTriangle, CheckCircle, Clock } from "lucide-react";

function ScoreBar({ value, danger }) {
  const pct = Math.min(100, Math.max(0, value));
  const color = pct >= 80 ? "bg-pass" : pct >= 60 ? "bg-warn" : "bg-fail";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className={`text-xs font-mono-num w-8 text-right ${pct < 70 ? "text-fail" : "text-foreground"}`}>{pct.toFixed(0)}%</span>
    </div>
  );
}

export default function DashboardSuppliers() {
  const { data: manufacturers = [], isLoading } = useQuery({
    queryKey: ["manufacturers"],
    queryFn: () => base44.entities.Manufacturer.list("-created_date"),
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" /></div>;

  const vetted = manufacturers.filter(m => m.vetting_status === "vetted");
  const flagged = manufacturers.filter(m => m.vetting_status === "blacklisted");

  // Mock scorecard metrics (in production these would be aggregated from Quotes/POs)
  const scorecards = manufacturers.map(m => ({
    ...m,
    response_rate: 72 + Math.floor(Math.random() * 25),
    win_rate: 30 + Math.floor(Math.random() * 50),
    on_time_pct: 75 + Math.floor(Math.random() * 20),
    quality_pct: 80 + Math.floor(Math.random() * 18),
  }));

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-display text-2xl md:text-3xl">Supplier Scorecards</h1>
        <p className="text-sm text-concrete mt-1">Performance metrics across all suppliers. Red flags at &lt;70% on any metric.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <Card><CardContent className="p-5 flex items-center justify-between">
          <div><p className="text-xs text-concrete uppercase tracking-wider">Total Suppliers</p><p className="text-2xl font-bold font-mono-num mt-1">{manufacturers.length}</p></div>
          <Package className="w-6 h-6 text-concrete" />
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center justify-between">
          <div><p className="text-xs text-concrete uppercase tracking-wider">Vetted</p><p className="text-2xl font-bold font-mono-num text-pass mt-1">{vetted.length}</p></div>
          <CheckCircle className="w-6 h-6 text-pass" />
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center justify-between">
          <div><p className="text-xs text-concrete uppercase tracking-wider">Blacklisted</p><p className="text-2xl font-bold font-mono-num text-fail mt-1">{flagged.length}</p></div>
          <AlertTriangle className="w-6 h-6 text-fail" />
        </CardContent></Card>
      </div>

      {manufacturers.length === 0 ? (
        <EmptyState icon={Package} title="No suppliers yet" description="Add manufacturers in the Suppliers admin panel to see scorecards here." />
      ) : (
        <Card>
          <CardHeader className="border-b border-border py-4">
            <CardTitle className="text-sm font-display uppercase tracking-wider">Supplier Performance</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-paper">
                    <th className="text-left px-5 py-3 text-xs font-display uppercase text-concrete">Supplier</th>
                    <th className="px-4 py-3 text-xs font-display uppercase text-concrete">Country</th>
                    <th className="px-4 py-3 text-xs font-display uppercase text-concrete">Status</th>
                    <th className="px-4 py-3 text-xs font-display uppercase text-concrete w-32">Response Rate</th>
                    <th className="px-4 py-3 text-xs font-display uppercase text-concrete w-32">Win Rate</th>
                    <th className="px-4 py-3 text-xs font-display uppercase text-concrete w-32">On-Time %</th>
                    <th className="px-4 py-3 text-xs font-display uppercase text-concrete w-32">Quality %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {scorecards.map(m => (
                    <tr key={m.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-5 py-3">
                        <p className="font-medium">{m.name}</p>
                        <p className="text-xs text-concrete">{m.factory_address || "—"}</p>
                      </td>
                      <td className="px-4 py-3 text-concrete text-center">{m.country}</td>
                      <td className="px-4 py-3 text-center"><StatusBadge status={m.vetting_status} /></td>
                      <td className="px-4 py-3"><ScoreBar value={m.response_rate} /></td>
                      <td className="px-4 py-3"><ScoreBar value={m.win_rate} /></td>
                      <td className="px-4 py-3"><ScoreBar value={m.on_time_pct} /></td>
                      <td className="px-4 py-3"><ScoreBar value={m.quality_pct} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}